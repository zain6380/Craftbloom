import { useEffect } from "react";
import { Link } from "react-router-dom";
import { business, formatPrice } from "../../config/business.js";
import { useCart } from "../../hooks/useCart.js";
import CartItem from "../CartItem.jsx";
import Button from "../ui/Button.jsx";
import { ArrowRight, Cart, Close } from "../ui/Icons.jsx";
import "./CartDrawer.css";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    count,
    subtotal,
    shipping,
    total,
    closeCart,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return undefined;

    document.body.classList.add("no-scroll");
    const handleKey = (event) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, closeCart]);

  const remaining = Math.max(0, business.shipping.freeThreshold - subtotal);
  const progress = Math.min(
    100,
    (subtotal / business.shipping.freeThreshold) * 100
  );

  return (
    <>
      <div
        className={`cart-drawer__backdrop ${isOpen ? "is-open" : ""}`.trim()}
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer ${isOpen ? "is-open" : ""}`.trim()}
        aria-hidden={!isOpen}
        aria-label="Shopping cart"
      >
        <header className="cart-drawer__head">
          <h2>
            Your cart
            {count > 0 && <span className="cart-drawer__count">({count})</span>}
          </h2>
          <button
            type="button"
            className="cart-drawer__close"
            onClick={closeCart}
            aria-label="Close cart"
          >
            <Close size={22} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <span className="cart-drawer__empty-mark">
              <Cart size={30} />
            </span>
            <h3>Your cart is empty</h3>
            <p>
              Discover hand-poured scents made for slow evenings and thoughtful
              gifts.
            </p>
            <Button
              to="/shop"
              variant="primary"
              size="md"
              onClick={closeCart}
            >
              Continue shopping <ArrowRight size={16} />
            </Button>
          </div>
        ) : (
          <>
            <div className="cart-drawer__body">
              <ul className="cart-items">
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onNavigate={closeCart}
                  />
                ))}
              </ul>

              <div className="cart-shipping">
                <p>
                  {remaining > 0
                    ? `You're ${formatPrice(remaining)} away from free delivery.`
                    : "Nice — you've unlocked free delivery."}
                </p>
                <div className="cart-shipping__track">
                  <span
                    className="cart-shipping__bar"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <footer className="cart-drawer__foot">
              <div className="cart-drawer__row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div className="cart-drawer__row">
                <span>Delivery</span>
                <span>
                  {shipping === 0 ? "Free" : formatPrice(shipping)}
                </span>
              </div>
              <div className="cart-drawer__row cart-drawer__row--total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <p className="cart-drawer__note">
                No payment is taken here. We confirm your order and payment
                method on WhatsApp.
              </p>
              <Button
                to="/checkout"
                variant="primary"
                size="md"
                full
                onClick={closeCart}
              >
                Proceed to checkout <ArrowRight size={16} />
              </Button>
              <Link
                to="/cart"
                className="cart-drawer__continue"
                onClick={closeCart}
              >
                View full cart
              </Link>
              <button
                type="button"
                className="cart-drawer__continue"
                onClick={closeCart}
              >
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
