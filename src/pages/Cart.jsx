import { Link } from "react-router-dom";
import { formatPrice } from "../config/business.js";
import { useCart } from "../hooks/useCart.js";
import Button from "../components/ui/Button.jsx";
import CartItem from "../components/CartItem.jsx";
import { ArrowRight, Cart as CartIcon } from "../components/ui/Icons.jsx";
import "../styles/cart.css";

export default function Cart() {
  const { items, count, subtotal, shipping, total, clearCart } = useCart();

  return (
    <section className="cart-page">
      <div className="container">
        <header className="cart-page__head">
          <span className="eyebrow">Your cart</span>
          <h1>
            {items.length === 0
              ? "Your cart is waiting for a little warmth."
              : "Your selected candles."}
          </h1>
          <p>
            {items.length === 0
              ? "Browse the collection and add a scent that fits the moment."
              : `${count} ${count === 1 ? "item" : "items"} ready for checkout. Our team reviews availability and confirms your order.`}
          </p>
        </header>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty__mark">
              <CartIcon size={32} />
            </span>
            <h2>Your cart is empty</h2>
            <p>
              Start with a soft lavender, a warm vanilla or a classic rose.
              Every candle is hand-poured in small batches.
            </p>
            <Button to="/shop" variant="primary" size="lg">
              Continue Shopping <ArrowRight size={18} />
            </Button>
          </div>
        ) : (
          <div className="cart-page__grid">
            <div className="cart-page__items">
              <ul className="cart-items">
                {items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </ul>

              <div className="cart-page__actions">
                <Link to="/shop" className="cart-clear">
                  Continue Shopping
                </Link>
                <button type="button" className="cart-clear" onClick={clearCart}>
                  Clear cart
                </button>
              </div>
            </div>

            <aside className="cart-summary" aria-label="Order summary">
              <h2>Order summary</h2>

              <div className="cart-summary__rows">
                <div className="cart-summary__row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <div className="cart-summary__row">
                  <span>Delivery</span>
                  <strong>
                    {shipping === 0 ? "Free" : formatPrice(shipping)}
                  </strong>
                </div>
              </div>

              <div className="cart-summary__total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <Button to="/checkout" variant="primary" size="lg">
                Proceed to Checkout <ArrowRight size={18} />
              </Button>
              <p className="cart-summary__note">
                No payment is taken on this website. Our team will review your
                order and contact you after confirmation.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
