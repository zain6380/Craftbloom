import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const allowedRoles = ["Owner", "Admin", "Product Manager"];
const allowedTemplateParameters = [
  "customer_name",
  "order_number",
  "total",
  "payment_method",
  "city",
] as const;
type TemplateParameter = (typeof allowedTemplateParameters)[number];
const retryAfterMs = 10 * 60 * 1000;

function isTemplateParameterMapping(
  value: unknown
): value is TemplateParameter[] {
  return (
    Array.isArray(value) &&
    value.every(
      (field: unknown) =>
        typeof field === "string" &&
        allowedTemplateParameters.some((allowed) => allowed === field)
    )
  );
}

type Order = {
  id: string;
  customer_name: string;
  customer_phone_normalized: string;
  customer_city: string;
  payment_method: string;
  order_number: string;
  total: number;
  status: string;
  whatsapp_opt_in: boolean;
  whatsapp_confirmation_started_at: string | null;
  whatsapp_confirmation_sent_at: string | null;
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getTemplateSettings() {
  const accessToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
  const templateName = Deno.env.get("WHATSAPP_TEMPLATE_NAME");
  const language = Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE");
  const graphApiVersion = Deno.env.get("WHATSAPP_GRAPH_API_VERSION");
  const mappingValue = Deno.env.get("WHATSAPP_TEMPLATE_PARAMETER_MAPPING");

  if (
    !accessToken ||
    !phoneNumberId ||
    !templateName ||
    !language ||
    !graphApiVersion ||
    mappingValue === undefined
  ) {
    return {
      error:
        "WhatsApp sending is not configured. Set all required WhatsApp Edge Function secrets.",
    };
  }
  if (
    !/^\d+$/.test(phoneNumberId) ||
    !/^[a-zA-Z0-9_]+$/.test(templateName) ||
    !/^[a-zA-Z0-9_-]+$/.test(language) ||
    !/^v\d+\.\d+$/.test(graphApiVersion)
  ) {
    return { error: "WhatsApp template settings contain an invalid value." };
  }

  let parameterMapping: unknown;
  try {
    parameterMapping = JSON.parse(mappingValue);
  } catch {
    return {
      error:
        "WHATSAPP_TEMPLATE_PARAMETER_MAPPING must be a JSON array of supported fields.",
    };
  }
  if (!isTemplateParameterMapping(parameterMapping)) {
    return {
      error:
        "WhatsApp template mapping must use customer_name, order_number, total, payment_method, or city.",
    };
  }

  return {
    accessToken,
    phoneNumberId,
    templateName,
    language,
    graphApiVersion,
    parameterMapping,
  };
}

function getTemplateParameter(field: TemplateParameter, order: Order): string {
  switch (field) {
    case "customer_name":
      return order.customer_name;
    case "order_number":
      return order.order_number;
    case "total":
      return `Rs ${Number(order.total).toLocaleString("en-PK")}`;
    case "payment_method":
      return order.payment_method;
    case "city":
      return order.customer_city;
    default:
      throw new Error("Unsupported WhatsApp template parameter.");
  }
}

function getProviderError(body: unknown, status: number) {
  if (isRecord(body) && isRecord(body.error)) {
    if (typeof body.error.message === "string") return body.error.message;
  }
  return `WhatsApp provider returned HTTP ${status}.`;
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
    return jsonResponse({ error: "Sign in as an admin to send order updates." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: "The order confirmation service is not configured." }, 500);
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
  const { data: membership, error: membershipError } = await serviceClient
    .from("admin_users")
    .select("role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (membershipError) {
    return jsonResponse(
      { error: `Could not verify admin access: ${membershipError.message}` },
      500,
    );
  }
  if (!membership || !allowedRoles.includes(membership.role)) {
    return jsonResponse({ error: "You do not have permission to send order updates." }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON." }, 400);
  }
  if (!isRecord(body) || typeof body.orderId !== "string") {
    return jsonResponse({ error: "A valid order ID is required." }, 400);
  }
  const orderId = body.orderId;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      orderId
    )
  ) {
    return jsonResponse({ error: "A valid order ID is required." }, 400);
  }

  const { data: order, error: orderError } = await serviceClient
    .from("orders")
    .select(
      "id, customer_name, customer_phone_normalized, customer_city, payment_method, order_number, total, status, whatsapp_opt_in, whatsapp_confirmation_started_at, whatsapp_confirmation_sent_at"
    )
    .eq("id", orderId)
    .maybeSingle<Order>();
  if (orderError) {
    return jsonResponse({ error: `Could not load the order: ${orderError.message}` }, 500);
  }
  if (!order) {
    return jsonResponse({ error: "Order not found." }, 404);
  }
  if (order.status !== "confirmed") {
    return jsonResponse({ error: "Confirm the order before sending its WhatsApp update." }, 409);
  }
  if (!order.whatsapp_opt_in) {
    return jsonResponse({ error: "The customer did not consent to WhatsApp order updates." }, 400);
  }
  if (order.whatsapp_confirmation_sent_at) {
    return jsonResponse({
      alreadySent: true,
      sentAt: order.whatsapp_confirmation_sent_at,
    });
  }
  if (!/^\d{10,15}$/.test(order.customer_phone_normalized)) {
    return jsonResponse({ error: "The customer WhatsApp number is invalid." }, 400);
  }

  const settings = getTemplateSettings();
  if ("error" in settings) {
    return jsonResponse({ error: settings.error }, 500);
  }

  const startedAt = new Date().toISOString();
  const retryBefore = new Date(Date.now() - retryAfterMs).toISOString();
  const { data: claim, error: claimError } = await serviceClient
    .from("orders")
    .update({
      whatsapp_confirmation_started_at: startedAt,
      whatsapp_confirmation_error: null,
    })
    .eq("id", orderId)
    .eq("status", "confirmed")
    .eq("whatsapp_opt_in", true)
    .is("whatsapp_confirmation_sent_at", null)
    .or(
      `whatsapp_confirmation_started_at.is.null,whatsapp_confirmation_started_at.lt.${retryBefore}`
    )
    .select("id")
    .maybeSingle();

  if (claimError) {
    return jsonResponse({ error: `Could not prepare the message: ${claimError.message}` }, 500);
  }
  if (!claim) {
    const { data: latestOrder, error: latestError } = await serviceClient
      .from("orders")
      .select("status, whatsapp_confirmation_started_at, whatsapp_confirmation_sent_at")
      .eq("id", orderId)
      .maybeSingle();
    if (latestError) {
      return jsonResponse({ error: `Could not check message status: ${latestError.message}` }, 500);
    }
    if (latestOrder?.whatsapp_confirmation_sent_at) {
      return jsonResponse({
        alreadySent: true,
        sentAt: latestOrder.whatsapp_confirmation_sent_at,
      });
    }
    if (
      latestOrder?.whatsapp_confirmation_started_at &&
      Date.now() -
        new Date(latestOrder.whatsapp_confirmation_started_at).getTime() <
        retryAfterMs
    ) {
      return jsonResponse({ error: "A WhatsApp update is already being sent for this order." }, 409);
    }
    return jsonResponse(
      { error: "The order changed before the WhatsApp update could be sent." },
      409,
    );
  }

  const saveAttemptError = async (message: string, status = 502) => {
    const safeMessage = message.slice(0, 1000);
    const { error: saveError } = await serviceClient
      .from("orders")
      .update({
        whatsapp_confirmation_started_at: null,
        whatsapp_confirmation_error: safeMessage,
      })
      .eq("id", orderId);
    if (saveError) {
      return jsonResponse(
        {
          error: `${safeMessage} The failure state could not be saved: ${saveError.message}`,
        },
        500,
      );
    }
    return jsonResponse({ error: safeMessage }, status);
  };

  let providerResponse: Response;
  try {
    providerResponse = await fetch(
      `https://graph.facebook.com/${settings.graphApiVersion}/${settings.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${settings.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: order.customer_phone_normalized,
          type: "template",
          template: {
            name: settings.templateName,
            language: { code: settings.language },
            components: settings.parameterMapping.length
              ? [
                  {
                    type: "body",
                    parameters: settings.parameterMapping.map((field) => ({
                      type: "text",
                      text: getTemplateParameter(field, order),
                    })),
                  },
                ]
              : [],
          },
        }),
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not reach the WhatsApp provider.";
    return await saveAttemptError(`Could not reach the WhatsApp provider: ${message}`);
  }

  let providerBody: unknown;
  try {
    providerBody = await providerResponse.json();
  } catch {
    return await saveAttemptError(
      `WhatsApp provider returned an unreadable response (HTTP ${providerResponse.status}).`
    );
  }
  if (!providerResponse.ok) {
    return await saveAttemptError(
      getProviderError(providerBody, providerResponse.status)
    );
  }
  const providerMessage =
    isRecord(providerBody) && Array.isArray(providerBody.messages)
      ? providerBody.messages[0]
      : null;
  if (!isRecord(providerMessage) || typeof providerMessage.id !== "string") {
    return await saveAttemptError(
      "WhatsApp provider did not confirm that the message was accepted."
    );
  }

  const sentAt = new Date().toISOString();
  const { data: sentOrder, error: sentError } = await serviceClient
    .from("orders")
    .update({
      whatsapp_confirmation_started_at: null,
      whatsapp_confirmation_sent_at: sentAt,
      whatsapp_confirmation_error: null,
    })
    .eq("id", orderId)
    .is("whatsapp_confirmation_sent_at", null)
    .select("id")
    .maybeSingle();
  if (sentError || !sentOrder) {
    return jsonResponse(
      {
        error:
          "WhatsApp accepted the message, but its sent status could not be recorded. Check the order before retrying to avoid a duplicate.",
      },
      500,
    );
  }

  return jsonResponse({ sent: true, sentAt });
});
