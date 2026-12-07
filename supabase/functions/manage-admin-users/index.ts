import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const roles = ["Owner", "Admin", "Editor", "Product Manager"] as const;
type AdminRole = (typeof roles)[number];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === "string" && roles.includes(value as AdminRole);
}

function isValidPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 8 && value.length <= 72;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function databaseErrorResponse(error: { code?: string; message?: string }) {
  const message = error.message ?? "The admin database request failed.";
  if (
    ["42P01", "42703", "PGRST204", "PGRST205"].includes(error.code ?? "")
  ) {
    return jsonResponse(
      {
        error: `Admin database setup is incomplete. Run schema.sql, authorize the first Owner, then run team-photos.sql and admin-cms.sql in order. Details: ${message}`,
      },
      500,
    );
  }
  return jsonResponse({ error: message }, 500);
}

function getInviteRedirectTo(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return null;

  try {
    const url = new URL(origin);
    const isLocalHttp =
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname);
    if (url.origin !== origin || (url.protocol !== "https:" && !isLocalHttp)) {
      return null;
    }
    return new URL("/admin/accept-invite", url.origin).toString();
  } catch {
    return null;
  }
}

function inviteErrorResponse(error: { message?: string }) {
  const message = error.message ?? "Supabase could not send the invitation.";
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes("rate limit") || normalizedMessage.includes("too many")) {
    return jsonResponse(
      {
        error: `Supabase is limiting invitation emails. Wait before retrying and configure custom SMTP for reliable delivery. Details: ${message}`,
      },
      429,
    );
  }
  if (
    normalizedMessage.includes("redirect") &&
    (normalizedMessage.includes("allow") || normalizedMessage.includes("url"))
  ) {
    return jsonResponse(
      {
        error: `Supabase rejected the invite redirect. Add the exact /admin/accept-invite URL to Authentication > URL Configuration. Details: ${message}`,
      },
      400,
    );
  }
  return jsonResponse({ error: message }, 400);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return jsonResponse({ error: "Sign in as an Owner to manage admin users." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: "Admin user management is not configured on the server." }, 500);
  }

  const token = authorization.slice("Bearer ".length);
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) {
    return jsonResponse({ error: "Your session is invalid or has expired." }, 401);
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: actor, error: actorError } = await serviceClient
    .from("admin_users")
    .select("role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (actorError) {
    return databaseErrorResponse(actorError);
  }
  if (actor?.role !== "Owner") {
    return jsonResponse({ error: "Only an Owner can manage admin accounts." }, 403);
  }

  const writeActivityLog = async (entry: {
    action: string;
    recordId: string;
    recordLabel: string;
    changes: Record<string, unknown>;
  }) => {
    const { error } = await serviceClient.from("admin_activity_logs").insert({
      actor_user_id: authData.user.id,
      actor_email: authData.user.email ?? "Unknown user",
      action: entry.action,
      entity_type: "admin_users",
      record_id: entry.recordId,
      record_label: entry.recordLabel,
      changes: entry.changes,
    });
    return error?.message ?? null;
  };
  const activityLogFailure = (message: string) =>
    jsonResponse(
      {
        error: `The admin change was completed, but its activity record could not be saved: ${message}. Run supabase/admin-cms.sql to enable activity logging.`,
      },
      500,
    );
  const getTargetEmail = async (userId: string) => {
    const { data, error } = await serviceClient.auth.admin.getUserById(userId);
    if (error) return { email: "", error: error.message };
    return { email: data.user.email ?? userId, error: null };
  };

  let body: Record<string, unknown>;
  try {
    const parsedBody: unknown = await request.json();
    if (!isRecord(parsedBody)) {
      return jsonResponse({ error: "Request body must be a JSON object." }, 400);
    }
    body = parsedBody;
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON." }, 400);
  }

  if (body.action === "list") {
    const { data: memberships, error } = await serviceClient
      .from("admin_users")
      .select("user_id, role, created_at")
      .order("created_at", { ascending: true });

    if (error) return databaseErrorResponse(error);

    const members = await Promise.all(
      memberships.map(async (membership) => {
        const { data, error: userError } =
          await serviceClient.auth.admin.getUserById(membership.user_id);
        if (userError) throw userError;
        return {
          ...membership,
          email: data.user.email ?? "",
          status: data.user.email_confirmed_at ? "active" : "pending",
          isSelf: membership.user_id === authData.user.id,
        };
      })
    ).catch((error: Error) => error);

    if (members instanceof Error) {
      return jsonResponse({ error: members.message }, 500);
    }
    return jsonResponse({ users: members });
  }

  if (body.action === "create" || body.action === "create-with-password") {
    const createWithPassword = body.action === "create-with-password";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = body.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !isAdminRole(body.role)) {
      return jsonResponse({ error: "Enter a valid email address and admin role." }, 400);
    }
    if (createWithPassword && !isValidPassword(password)) {
      return jsonResponse({ error: "Password must be between 8 and 72 characters." }, 400);
    }

    let existingUser = null;
    for (let page = 1; page <= 50; page += 1) {
      const { data, error } = await serviceClient.auth.admin.listUsers({
        page,
        perPage: 200,
      });
      if (error) return jsonResponse({ error: error.message }, 500);

      existingUser = data.users.find(
        (user) => user.email?.toLowerCase() === email
      );
      if (existingUser || data.users.length < 200) break;
    }

    const { data: existingMembership, error: membershipLookupError } =
      existingUser
        ? await serviceClient
            .from("admin_users")
            .select("user_id")
            .eq("user_id", existingUser.id)
            .maybeSingle()
        : { data: null, error: null };
    if (membershipLookupError) {
      return databaseErrorResponse(membershipLookupError);
    }
    if (existingMembership) {
      if (existingUser && !existingUser.email_confirmed_at) {
        return jsonResponse(
          {
            error: "An invitation is already pending for this email. Open the original invite email; sending it again from this form is not supported. If the invite expired, remove only that unconfirmed user in Supabase Authentication > Users, then invite them again.",
          },
          409,
        );
      }
      return jsonResponse({ error: "This account is already an admin." }, 409);
    }

    if (createWithPassword && existingUser) {
      return jsonResponse(
        {
          error: "A Supabase account already exists for this email. Add it with email invite mode first, then use Set password in the admin user list.",
        },
        409,
      );
    }

    let userId = existingUser?.id;
    let createdAuthUser = false;
    if (createWithPassword) {
      if (!isValidPassword(password)) {
        return jsonResponse({ error: "Password must be between 8 and 72 characters." }, 400);
      }
      const { data, error } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      if (!data.user) {
        return jsonResponse({ error: "Supabase did not return the created user." }, 500);
      }
      userId = data.user.id;
      createdAuthUser = true;
    } else if (!userId) {
      const redirectTo = getInviteRedirectTo(request);
      if (!redirectTo) {
        return jsonResponse(
          { error: "Could not determine a safe invite redirect. Open the admin page from localhost or your HTTPS website and try again." },
          400,
        );
      }

      const { data, error } = await serviceClient.auth.admin.inviteUserByEmail(
        email,
        { redirectTo },
      );
      if (error) return inviteErrorResponse(error);
      if (!data.user) {
        return jsonResponse({ error: "Supabase did not return the invited user." }, 500);
      }
      userId = data.user.id;
      createdAuthUser = true;
    }
    if (!userId) {
      return jsonResponse({ error: "Supabase did not return a user ID." }, 500);
    }

    const { error: insertError } = await serviceClient.from("admin_users").insert({
      user_id: userId,
      role: body.role,
    });
    if (insertError) {
      if (createdAuthUser) {
        const { error: cleanupError } =
          await serviceClient.auth.admin.deleteUser(userId);
        if (cleanupError) {
          return jsonResponse(
            { error: `${insertError.message} Auth user cleanup failed: ${cleanupError.message}` },
            500
          );
        }
      }
      return databaseErrorResponse(insertError);
    }

    const activityError = await writeActivityLog({
      action: createWithPassword
        ? "CREATE"
        : createdAuthUser
          ? "INVITE_SENT"
          : "ACCESS_GRANTED",
      recordId: userId,
      recordLabel: email,
      changes: {
        role: { before: null, after: body.role },
        access: { before: null, after: "Granted" },
        setup: {
          before: null,
          after: createWithPassword
            ? "Password set by Owner"
            : createdAuthUser
              ? "Email invitation sent"
              : "Existing account added",
        },
      },
    });
    if (activityError) return activityLogFailure(activityError);

    return jsonResponse({
      message: createWithPassword
        ? "Admin account created with the chosen password. No email was sent; share the password securely."
        : createdAuthUser
          ? "Invite sent. The user can set a password from the email."
          : "Existing account added as an admin.",
    }, 201);
  }

  if (body.action === "set-password") {
    const userId = typeof body.userId === "string" ? body.userId : "";
    const password = body.password;
    if (!userId || userId === authData.user.id) {
      return jsonResponse({ error: "Choose another admin account to update." }, 400);
    }
    if (!isValidPassword(password)) {
      return jsonResponse({ error: "Password must be between 8 and 72 characters." }, 400);
    }

    const { data: target, error: targetError } = await serviceClient
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (targetError) return databaseErrorResponse(targetError);
    if (!target) return jsonResponse({ error: "Admin account was not found." }, 404);

    const targetAccount = await getTargetEmail(userId);
    if (targetAccount.error) {
      return jsonResponse({ error: targetAccount.error }, 500);
    }

    const { error } = await serviceClient.auth.admin.updateUserById(userId, {
      password,
      email_confirm: true,
    });
    if (error) return jsonResponse({ error: error.message }, 400);
    const activityError = await writeActivityLog({
      action: "SET_PASSWORD",
      recordId: userId,
      recordLabel: targetAccount.email,
      changes: {
        password: { before: null, after: "[updated; value not stored]" },
      },
    });
    if (activityError) return activityLogFailure(activityError);

    return jsonResponse({
      message: "Password set and email confirmed. Share the password securely with the account owner.",
    });
  }

  if (body.action === "update-role") {
    const userId = typeof body.userId === "string" ? body.userId : "";
    if (!userId || !isAdminRole(body.role)) {
      return jsonResponse({ error: "Choose a valid user and admin role." }, 400);
    }
    if (userId === authData.user.id) {
      return jsonResponse({ error: "You cannot change your own Owner role." }, 400);
    }

    const { data: target, error: targetError } = await serviceClient
      .from("admin_users")
      .select("user_id, role")
      .eq("user_id", userId)
      .maybeSingle();
    if (targetError) return jsonResponse({ error: targetError.message }, 500);
    if (!target) return jsonResponse({ error: "Admin account was not found." }, 404);

    const targetAccount = await getTargetEmail(userId);
    if (targetAccount.error) {
      return jsonResponse({ error: targetAccount.error }, 500);
    }

    const { error } = await serviceClient
      .from("admin_users")
      .update({ role: body.role })
      .eq("user_id", userId);
    if (error) return jsonResponse({ error: error.message }, 400);
    const activityError = await writeActivityLog({
      action: "ROLE_UPDATE",
      recordId: userId,
      recordLabel: targetAccount.email,
      changes: {
        role: { before: target.role, after: body.role },
      },
    });
    if (activityError) return activityLogFailure(activityError);

    return jsonResponse({ message: "Admin role updated." });
  }

  if (body.action === "remove") {
    const userId = typeof body.userId === "string" ? body.userId : "";
    if (!userId || userId === authData.user.id) {
      return jsonResponse({ error: "Choose another admin account to remove." }, 400);
    }

    const { data: target, error: targetError } = await serviceClient
      .from("admin_users")
      .select("user_id, role")
      .eq("user_id", userId)
      .maybeSingle();
    if (targetError) return jsonResponse({ error: targetError.message }, 500);
    if (!target) return jsonResponse({ error: "Admin account was not found." }, 404);

    const targetAccount = await getTargetEmail(userId);
    if (targetAccount.error) {
      return jsonResponse({ error: targetAccount.error }, 500);
    }

    const { error } = await serviceClient
      .from("admin_users")
      .delete()
      .eq("user_id", userId);
    if (error) return jsonResponse({ error: error.message }, 400);
    const activityError = await writeActivityLog({
      action: "ACCESS_REMOVED",
      recordId: userId,
      recordLabel: targetAccount.email,
      changes: {
        role: { before: target.role, after: null },
        access: { before: "Granted", after: "Removed" },
      },
    });
    if (activityError) return activityLogFailure(activityError);

    return jsonResponse({
      message: "Admin access removed. The Supabase Auth account was kept.",
    });
  }

  return jsonResponse({ error: "Unknown admin user action." }, 400);
});
