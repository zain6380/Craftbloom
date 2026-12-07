import { useEffect, useRef, useState } from "react";
import { formatPrice } from "../config/business.js";
import { useCart } from "../hooks/useCart.js";
import CheckoutForm from "../components/CheckoutForm.jsx";
import Button from "../components/ui/Button.jsx";
import { ArrowRight, Cart as CartIcon, Check } from "../components/ui/Icons.jsx";
import {
  cancelCustomerOrder,
  createCustomerOrder,
  getCustomerOrderStatus,
} from "../services/orderService.js";
import "../styles/checkout.css";

const orderStatusLabels = {
  new: "Awaiting admin confirmation",
  confirmed: "Confirmed",
  preparing: "Being prepared",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function OrderSummary({
  items,
  subtotal,
  shipping,
  total,
  paymentMethod,
  heading = "Your order",
}) {
  const isManualPayment =
    paymentMethod === "JazzCash" || paymentMethod === "Easypaisa";

  return (
    <aside className="checkout-summary" aria-label="Order summary">
      <h2>{heading}</h2>

      <ul className="checkout-summary__items">
        {items.map((item) => (
          <li key={item.id}>
            <div className="checkout-summary__media">
              <img
                src={item.image}
                alt={item.imageAlt ?? item.name}
                loading="lazy"
              />
            </div>
            <div className="checkout-summary__item">
              <strong>{item.name}</strong>
              <span>
                {item.quantity} × {formatPrice(item.price)}
              </span>
            </div>
            <span className="checkout-summary__line">
              {formatPrice(item.price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="checkout-summary__rows">
        <div>
          <span>Subtotal</span>
          <strong>{formatPrice(subtotal)}</strong>
        </div>
        <div>
          <span>Delivery</span>
          <strong>{shipping === 0 ? "Free" : formatPrice(shipping)}</strong>
        </div>
        <div className="checkout-summary__total">
          <span>Total</span>
          <strong>{formatPrice(total)}</strong>
        </div>
      </div>

      <p className="checkout-summary__note">
        {isManualPayment
          ? "Payment details will be shared after our team reviews your order. Payment is confirmed manually."
          : paymentMethod
            ? "Payment is collected on delivery. Our team will contact you after reviewing your order."
            : "Payment is confirmed manually after your order is reviewed. No payment is taken on this website."}
      </p>
    </aside>
  );
}

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const [stage, setStage] = useState("form");
  const [order, setOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const submissionInProgress = useRef(false);

  useEffect(() => {
    if (stage !== "complete" || order?.status !== "new") return undefined;

    let active = true;
    const refreshStatus = async () => {
      try {
        const latest = await getCustomerOrderStatus(order.requestId);
        if (!active) return;
        setStatusError("");
        setOrder((current) =>
          current && current.status !== latest.status
            ? { ...current, status: latest.status }
            : current
        );
      } catch (error) {
        if (active) setStatusError(error.message);
      }
    };

    refreshStatus();
    const intervalId = window.setInterval(refreshStatus, 10000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [stage, order?.requestId, order?.status]);

  const handlePlaceOrder = async (customer) => {
    if (submissionInProgress.current) return;
    submissionInProgress.current = true;
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const savedOrder = await createCustomerOrder({
        requestId,
        customer,
        items,
      });
      const orderData = {
        requestId,
        orderNumber: savedOrder.orderNumber,
        status: savedOrder.status,
        customer,
        items: savedOrder.items,
        paymentMethod: customer.paymentMethod,
        instructions: customer.instructions,
        subtotal: savedOrder.subtotal,
        shipping: savedOrder.shipping,
        total: savedOrder.total,
      };

      setOrder(orderData);
      clearCart();
      setStage("complete");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCancelOrder = async () => {
    if (
      !order ||
      order.status !== "new" ||
      !window.confirm(
        "Cancel this order? This is only available before our team confirms it."
      )
    ) {
      return;
    }

    setIsCancelling(true);
    setCancelError("");
    try {
      await cancelCustomerOrder(order.requestId);
      setOrder((current) =>
        current ? { ...current, status: "cancelled" } : current
      );
    } catch (error) {
      setCancelError(error.message);
    } finally {
      setIsCancelling(false);
    }
  };

  if (stage === "complete" && order) {
    const isCancelled = order.status === "cancelled";
    const statusLabel = orderStatusLabels[order.status] ?? "Processing";
    const confirmationLabel = isCancelled
      ? "Order cancelled"
      : order.status === "new"
        ? "Order placed"
        : `Order ${statusLabel.toLowerCase()}`;
    return (
      <section className="checkout-page">
        <div className="container checkout-empty">
          <span className="checkout-empty__mark">
            {isCancelled ? <CartIcon size={32} /> : <Check size={32} />}
          </span>
          <span className="eyebrow">{confirmationLabel}</span>
          <h1>
            {isCancelled
              ? "Your order has been cancelled."
              : `Thanks, ${order.customer.fullName.split(" ")[0]}.`}
          </h1>
          <p>
            {isCancelled
              ? `Order ${order.orderNumber} has been cancelled.`
              : order.status === "new"
                ? `Order ${order.orderNumber} is awaiting admin confirmation. We will contact you at ${order.customer.whatsapp} once it is confirmed.`
                : `Order ${order.orderNumber} is ${statusLabel.toLowerCase()}.`}
          </p>
          <div className="checkout-order-status" role="status">
            <span>Current status</span>
            <strong>{statusLabel}</strong>
          </div>
          {statusError && (
            <p className="checkout-cancel-error" role="alert">
              Could not refresh the order status: {statusError}
            </p>
          )}
          {cancelError && (
            <p className="checkout-cancel-error" role="alert">
              Could not cancel this order: {cancelError}
            </p>
          )}
          <div className="checkout-empty__actions">
            {!isCancelled && order.status === "new" && (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={isCancelling}
                onClick={handleCancelOrder}
              >
                {isCancelling ? "Cancelling…" : "Cancel Order"}
              </Button>
            )}
            <Button to="/shop" variant="primary" size="lg">
              Continue Shopping <ArrowRight size={18} />
            </Button>
            <Button to="/" variant="secondary" size="lg">
              Back Home
            </Button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="checkout-page">
        <div className="container checkout-empty">
          <span className="checkout-empty__mark">
            <CartIcon size={32} />
          </span>
          <span className="eyebrow">Checkout</span>
          <h1>Your cart is empty.</h1>
          <p>
            Add a candle to your cart before continuing to checkout. Delivery
            and payment details are confirmed after the team reviews your order.
          </p>
          <div className="checkout-empty__actions">
            <Button to="/shop" variant="primary" size="lg">
              Continue Shopping <ArrowRight size={18} />
            </Button>
            <Button to="/cart" variant="secondary" size="lg">
              View Cart
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="container">
        <header className="checkout-page__head">
          <span className="eyebrow">Checkout</span>
          <h1>Confirm your delivery details.</h1>
          <p>
            Fill in your information and choose a payment method. Your order
            will be sent to our admin team for review. We will contact you after
            it is confirmed.
          </p>
        </header>

        <div className="checkout-page__grid">
          <CheckoutForm
            onSubmit={handlePlaceOrder}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
          <OrderSummary
            items={items}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
            paymentMethod=""
          />
        </div>
      </div>
    </section>
  );
}
