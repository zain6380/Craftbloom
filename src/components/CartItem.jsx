import { Link } from "react-router-dom";
import { formatPrice } from "../config/business.js";
import { useCart } from "../hooks/useCart.js";
import QuantitySelector from "./ui/QuantitySelector.jsx";
import { Close } from "./ui/Icons.jsx";
import "../styles/cart.css";

export default function CartItem({ item, onNavigate }) {
  const { updateQuantity, removeItem } = useCart();
  const maxQuantity = Number.isFinite(item.stockQuantity)
    ? Math.max(0, Math.min(item.stockQuantity, 99))
    : 99;

  return (
    <li className="cart-item">
      <Link
        to={`/product/${item.slug}`}
        className="cart-item__media"
        onClick={onNavigate}
      >
        <img src={item.image} alt={item.imageAlt ?? item.name} loading="lazy" />
      </Link>

      <div className="cart-item__info">
        <div className="cart-item__top">
          <h3>
            <Link to={`/product/${item.slug}`} onClick={onNavigate}>
              {item.name}
            </Link>
          </h3>
          <button
            type="button"
            className="cart-item__remove"
            onClick={() => removeItem(item.id)}
            aria-label={`Remove ${item.name} from cart`}
          >
            <Close size={15} />
          </button>
        </div>

        <p className="cart-item__price">{formatPrice(item.price)}</p>

        <div className="cart-item__bottom">
          <QuantitySelector
            value={item.quantity}
            max={maxQuantity}
            onChange={(quantity) => updateQuantity(item.id, quantity)}
          />
          <span className="cart-item__total">
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </li>
  );
}
