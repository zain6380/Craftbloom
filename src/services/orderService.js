import { requireSupabase } from "./supabase.js";

const ORDER_SELECT =
  "id, order_number, customer_name, customer_phone, customer_city, delivery_address, payment_method, instructions, subtotal, shipping, total, status, whatsapp_opt_in, whatsapp_confirmation_started_at, whatsapp_confirmation_sent_at, whatsapp_confirmation_error, created_at, updated_at, order_items(id, product_id, product_name, image_url, quantity, unit_price, line_total)";

function mapOrderItem(item) {
  return {
    id: item.id ?? item.product_id ?? item.product_name,
    productId: item.product_id,
    name: item.product_name,
    image: item.image_url,
    quantity: Number(item.quantity),
    price: Number(item.unit_price),
    lineTotal: Number(item.line_total),
  };
}

function mapOrder(row) {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    city: row.customer_city,
    address: row.delivery_address,
    paymentMethod: row.payment_method,
    instructions: row.instructions,
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    status: row.status,
    whatsappOptIn: row.whatsapp_opt_in,
    whatsappConfirmationStartedAt: row.whatsapp_confirmation_started_at,
    whatsappConfirmationSentAt: row.whatsapp_confirmation_sent_at,
    whatsappConfirmationError: row.whatsapp_confirmation_error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: (row.order_items ?? []).map(mapOrderItem),
  };
}

export async function createCustomerOrder({ requestId, customer, items }) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("create_customer_order", {
    p_request_id: requestId,
    p_customer: customer,
    p_items: items.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
    })),
  });

  if (error) throw error;
  if (
    !data ||
    typeof data !== "object" ||
    typeof data.order_number !== "string" ||
    !Array.isArray(data.items)
  ) {
    throw new Error(
      "The order service returned an incomplete response. Check the orders database setup and try again."
    );
  }

  return {
    id: data.id,
    orderNumber: data.order_number,
    subtotal: Number(data.subtotal),
    shipping: Number(data.shipping),
    total: Number(data.total),
    status: data.status,
    createdAt: data.created_at,
    items: data.items.map(mapOrderItem),
  };
}

export async function cancelCustomerOrder(requestId) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("cancel_customer_order", {
    p_request_id: requestId,
  });

  if (error) throw error;
  if (!data || data.status !== "cancelled") {
    throw new Error(
      "The order cancellation service returned an unexpected response."
    );
  }
  return data;
}

export async function getCustomerOrderStatus(requestId) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("get_customer_order_status", {
    p_request_id: requestId,
  });

  if (error) throw error;
  const knownStatuses = [
    "new",
    "confirmed",
    "preparing",
    "shipped",
    "delivered",
    "cancelled",
  ];
  if (
    !data ||
    typeof data.order_number !== "string" ||
    !knownStatuses.includes(data.status)
  ) {
    throw new Error(
      "The order status service returned an unexpected response."
    );
  }
  return data;
}

export async function getAdminOrders() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("orders")
    .select(ORDER_SELECT)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw error;
  return data.map(mapOrder);
}

export async function updateAdminOrderStatus(orderId, status) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select("id, status, updated_at")
    .single();

  if (error) throw error;
  return data;
}

export async function sendOrderConfirmation(orderId) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke(
    "send-order-confirmation",
    { body: { orderId } }
  );

  if (error) {
    const response = error.context;
    if (response && typeof response.clone === "function") {
      let body;
      try {
        body = await response.clone().json();
      } catch {
        body = null;
      }
      if (typeof body?.error === "string") {
        throw new Error(body.error);
      }
    }
    throw error;
  }

  if (!data || (data.sent !== true && data.alreadySent !== true)) {
    throw new Error(
      "The WhatsApp confirmation service returned an unexpected response."
    );
  }
  return data;
}

export function subscribeToAdminOrders(onChange, onError, onStatus) {
  const client = requireSupabase();
  return client
    .channel("craftbloom-admin-orders")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "orders" },
      onChange
    )
    .subscribe((status, error) => {
      onStatus?.(status);
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        onError?.(
          error?.message ??
            "Live order updates are unavailable. Confirm orders.sql was applied and Realtime is enabled."
        );
      }
    });
}

export function subscribeToNewAdminOrders(onInsert, onError, onStatus) {
  const client = requireSupabase();
  return client
    .channel("craftbloom-admin-order-notifications")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "orders" },
      (payload) => onInsert(payload.new)
    )
    .subscribe((status, error) => {
      onStatus?.(status);
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        onError?.(
          error?.message ??
            "Live order alerts are unavailable. Confirm orders.sql was applied and Realtime is enabled."
        );
      }
    });
}

export async function removeOrderSubscription(channel) {
  if (!channel) return;
  const client = requireSupabase();
  const status = await client.removeChannel(channel);
  if (status !== "ok") {
    throw new Error(`Could not close the live order subscription (${status}).`);
  }
}
