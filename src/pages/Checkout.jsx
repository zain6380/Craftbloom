import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../config/business.js";
import { useCart } from "../hooks/useCart.js";
import CheckoutForm from "../components/CheckoutForm.jsx";
import Button from "../components/ui/Button.jsx";
import { ArrowRight, Cart as CartIcon, WhatsApp } from "../components/ui/Icons.jsx";
import { buildOrderMessage, openWhatsApp } from "../utils/whatsapp.js";
import "../styles/checkout.css";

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
          ? "Verified payment details are shared on WhatsApp after order confirmation. Payment is confirmed manually."
          : paymentMethod
            ? "Payment is collected on delivery. We will confirm your order on WhatsApp."
            : "Payment is confirmed manually on WhatsApp. No payment is taken on this website."}
      </p>
    </aside>
  );
}

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const [stage, setStage] = useState("form");
  const [order, setOrder] = useState(null);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handlePlaceOrder = (customer) => {
    const orderData = {
      orderNumber: `CB-${Date.now().toString().slice(-6)}`,
      customer,
      items,
      paymentMethod: customer.paymentMethod,
      instructions: customer.instructions,
      subtotal,
      shipping,
      total,
    };
    const message = buildOrderMessage(orderData);
    const url = openWhatsApp(message);

    setOrder({ ...orderData, message });
    setWhatsappUrl(url);
    setStage("confirm");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmSent = () => {
    clearCart();
    setStage("complete");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (stage === "complete" && order) {
    return (
      <section className="checkout-page">
        <div className="container checkout-empty">
          <span className="checkout-empty__mark">
            <WhatsApp size={32} />
          </span>
          <span className="eyebrow">Order request prepared</span>
          <h1>Thanks, {order.customer.fullName.split(" ")[0]}.</h1>
          <p>
            If you sent the WhatsApp message, we will confirm availability,
            delivery and payment details with you there. Your cart has now been
            cleared.
          </p>
          <div className="checkout-empty__actions">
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

  if (stage === "confirm" && order) {
    return (
      <section className="checkout-page">
        <div className="container">
          <header className="checkout-page__head">
            <span className="eyebrow">One step left</span>
            <h1>Send your order on WhatsApp.</h1>
            <p>
              We opened WhatsApp with your order summary. Press send in
              WhatsApp, then confirm below. Your cart stays saved until you do.
            </p>
          </header>

          <div className="checkout-confirm">
            <div className="checkout-confirm__message">
              <h2>Order request {order.orderNumber}</h2>
              <pre>{order.message}</pre>
              <div className="checkout-confirm__actions">
                <Button
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="lg"
                >
                  <WhatsApp size={18} />
                  Open WhatsApp again
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={handleConfirmSent}
                >
                  I've sent my order — clear cart
                </Button>
              </div>
              <p className="checkout-confirm__note">
                Only clear the cart after you have sent the WhatsApp message.
                If you need to make changes, return to the cart first.
              </p>
              <Link to="/cart" className="checkout-confirm__back">
                Back to cart
              </Link>
            </div>

            <OrderSummary
              items={order.items}
              subtotal={order.subtotal}
              shipping={order.shipping}
              total={order.total}
              paymentMethod={order.paymentMethod}
              heading="Order summary"
            />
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
            and payment are confirmed on WhatsApp.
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
            Fill in your information, choose a payment method and place your
            order. We will finish the confirmation on WhatsApp.
          </p>
        </header>

        <div className="checkout-page__grid">
          <CheckoutForm onSubmit={handlePlaceOrder} />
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
