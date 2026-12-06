import { requireSupabase } from "./supabase.js";

async function getFunctionErrorMessage(error) {
  const response =
    typeof Response !== "undefined" && error.context instanceof Response
      ? error.context
      : null;

  if (response?.status === 404) {
    return "Admin user service is not deployed to this Supabase project yet. Deploy it with: npx supabase functions deploy manage-admin-users";
  }

  if (response) {
    try {
      const result = await response.clone().json();
      if (result?.error) return result.error;
    } catch {
      // Use the Functions client message when the response is not JSON.
    }

    if (response.status === 401) {
      return "Your admin session expired. Sign in again and retry.";
    }
  }

  if (error.name === "FunctionsFetchError") {
    return "Could not reach the admin user service. Deploy manage-admin-users to this Supabase project with: npx supabase functions deploy manage-admin-users. If it is already deployed, verify VITE_SUPABASE_URL points to that same project and check for browser network or CORS errors.";
  }

  return error.message;
}

async function invokeAdminUserAction(body) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke(
    "manage-admin-users",
    { body }
  );

  if (error) {
    throw new Error(await getFunctionErrorMessage(error));
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function listAdminUsers() {
  const { users } = await invokeAdminUserAction({ action: "list" });
  return users;
}

export async function createAdminUser(email, role, password) {
  return invokeAdminUserAction({
    action: password ? "create-with-password" : "create",
    email,
    role,
    ...(password ? { password } : {}),
  });
}

export async function setAdminUserPassword(userId, password) {
  return invokeAdminUserAction({ action: "set-password", userId, password });
}

export async function updateAdminUserRole(userId, role) {
  return invokeAdminUserAction({ action: "update-role", userId, role });
}

export async function removeAdminUser(userId) {
  return invokeAdminUserAction({ action: "remove", userId });
}
