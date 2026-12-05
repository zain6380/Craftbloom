import { business, formatPrice } from "../config/business.js";

export function buildOrderMessage({
  orderNumber,
  customer,
  items,
  paymentMethod,
  instructions,
  subtotal,
  shipping,
  total,
}) {
  const lines = [
    `Hi ${business.name}, I'd like to place an order.`,
    "",
    `*Order ${orderNumber}*`,
    ...items.map(
      (item) =>
        `• ${item.quantity} × ${item.name} — ${formatPrice(
          item.price * item.quantity
        )}`
    ),
    "",
    `Subtotal: ${formatPrice(subtotal)}`,
    `Delivery: ${shipping === 0 ? "Free" : formatPrice(shipping)}`,
    `Total: ${formatPrice(total)}`,
    "",
    "*Customer details*",
    `Name: ${customer.fullName}`,
    `WhatsApp: ${customer.whatsapp}`,
    `City: ${customer.city}`,
    `Address: ${customer.address}`,
    `Payment method: ${paymentMethod}`,
    instructions ? `Additional instructions: ${instructions}` : null,
    "",
    "Please confirm my order and share the next steps. Thank you!",
  ];

  return lines.filter((line) => line !== null).join("\n");
}

export function getWhatsAppUrl(message) {
  const number = business.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message) {
  const url = getWhatsAppUrl(message);
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}
