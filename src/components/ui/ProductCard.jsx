import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../config/business.js";
import { useCart } from "../../hooks/useCart.js";
import Button from "./Button.jsx";
import { Check, Plus } from "./Icons.jsx";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);
  const outOfStock =
    Number.isFinite(product.stockQuantity) && product.stockQuantity <= 0;

  useEffect(
    () => () => window.clearTimeout(timerRef.current),
    []
  );

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="product-card">
      <Link
        to={`/product/${product.slug}`}
        className="product-card__media"
        aria-label={`View details for ${product.name}`}
      >
        <img
          className="product-card__photo"
          src={product.image}
          alt={product.imageAlt ?? product.name}
          loading="lazy"
        />
        {outOfStock && (
          <span className="product-card__availability">Out of stock</span>
        )}
      </Link>

      <div className="product-card__body">
        <h3 className="product-card__title">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        <p className="product-card__desc">{product.description}</p>

        <div className="product-card__footer">
          <span className="product-card__price">
            {formatPrice(product.price)}
          </span>
          {product.salePrice && (
            <del className="product-card__old-price">
              {formatPrice(product.regularPrice)}
            </del>
          )}

          <div className="product-card__actions">
            <Button
              to={`/product/${product.slug}`}
              variant="secondary"
              size="sm"
            >
              View Details
            </Button>
            <Button
              type="button"
              variant={added ? "light" : "primary"}
              size="sm"
              onClick={handleAdd}
              disabled={outOfStock}
              aria-label={
                outOfStock
                  ? `${product.name} is out of stock`
                  : `Add ${product.name} to cart`
              }
              className={added ? "product-card__added" : ""}
            >
              {outOfStock ? (
                "Sold out"
              ) : (
                <>
                  {added ? <Check size={15} /> : <Plus size={15} />}
                  {added ? "Added" : "Add to Cart"}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
