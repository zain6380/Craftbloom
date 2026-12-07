import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatPrice } from "../config/business.js";
import { getPublicProducts } from "../services/productService.js";
import { useCart } from "../hooks/useCart.js";
import Button from "../components/ui/Button.jsx";
import ProductGrid from "../components/ui/ProductGrid.jsx";
import QuantitySelector from "../components/ui/QuantitySelector.jsx";
import { ArrowRight, Check, Truck } from "../components/ui/Icons.jsx";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [page, setPage] = useState({
    loading: true,
    product: null,
    related: [],
    error: "",
  });

  useEffect(() => {
    setQuantity(1);
    let active = true;
    setPage({ loading: true, product: null, related: [], error: "" });

    getPublicProducts()
      .then((products) => {
        if (!active) return;
        const product = products.find((item) => item.slug === slug) ?? null;
        setPage({
          loading: false,
          product,
          related: product
            ? products
                .filter((item) => item.id !== product.id)
                .slice(0, 2)
            : [],
          error: "",
        });
      })
      .catch((error) => {
        if (active) {
          setPage({
            loading: false,
            product: null,
            related: [],
            error: error.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (page.loading) {
    return (
      <section className="section product-missing" aria-live="polite">
        <div className="container product-missing__inner">
          <span className="eyebrow">One moment</span>
          <h1>Finding your candle.</h1>
        </div>
      </section>
    );
  }

  if (page.error) {
    return (
      <section className="section product-missing">
        <div className="container product-missing__inner">
          <span className="eyebrow">Something went wrong</span>
          <h1>We couldn't load this candle.</h1>
          <p role="alert">{page.error}</p>
          <Button to="/shop" variant="primary" size="lg">
            Back to the shop <ArrowRight size={18} />
          </Button>
        </div>
      </section>
    );
  }

  const { product, related } = page;

  if (!product) {
    return (
      <section className="section product-missing">
        <div className="container product-missing__inner">
          <span className="eyebrow">Not found</span>
          <h1>We couldn't find that candle.</h1>
          <p>
            It may have sold out or moved. Browse the full collection to find
            your next favourite.
          </p>
          <Button to="/shop" variant="primary" size="lg">
            Back to the shop <ArrowRight size={18} />
          </Button>
        </div>
      </section>
    );
  }

  const outOfStock =
    Number.isFinite(product.stockQuantity) && product.stockQuantity <= 0;
  const maxQuantity = Number.isFinite(product.stockQuantity)
    ? Math.max(Math.min(product.stockQuantity, 99), 1)
    : 99;
  const total = product.price * quantity;

  return (
    <>
      <section className="section product-detail">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/shop">Shop</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <div className="product-detail__grid">
            <div className="product-gallery">
              <div className="product-gallery__main grain-surface">
                <img
                  className="product-gallery__photo"
                  src={product.image}
                  alt={product.imageAlt ?? product.name}
                />
              </div>
            </div>

            <div className="product-info">
              <div className="product-info__head">
                <span className="product-info__collection">
                  Hand-poured candle
                </span>
                <h1>{product.name}</h1>
              </div>

              <div className="product-info__price">
                <span>{formatPrice(product.price)}</span>
                {product.salePrice && (
                  <del>{formatPrice(product.regularPrice)}</del>
                )}
              </div>

              <p className="product-info__desc">{product.description}</p>

              {Number.isFinite(product.stockQuantity) && (
                <p
                  className={`product-info__stock${
                    outOfStock ? " product-info__stock--empty" : ""
                  }`}
                >
                  {outOfStock
                    ? "Currently out of stock"
                    : `${product.stockQuantity} available`}
                </p>
              )}

              <div className="product-purchase">
                <QuantitySelector
                  max={maxQuantity}
                  value={quantity}
                  onChange={setQuantity}
                />
                <Button
                  variant="primary"
                  size="lg"
                  className="product-purchase__add"
                  disabled={outOfStock}
                  onClick={() => addItem(product, quantity)}
                >
                  {outOfStock
                    ? "Out of stock"
                    : `Add to cart — ${formatPrice(total)}`}
                </Button>
              </div>

              <p className="product-shipping">
                <Truck size={18} />
                Our team confirms availability and delivery after checkout.
              </p>

              <div className="product-details">
                <h2>Good to know</h2>
                <ul>
                  <li>
                    <Check size={16} />
                    Hand-poured in small batches
                  </li>
                  <li>
                    <Check size={16} />
                    Order updates are sent after team confirmation
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--cream-deep product-related">
          <div className="container">
            <div className="product-related__head">
              <div>
                <span className="eyebrow">You may also like</span>
                <h2>Choose another scent.</h2>
              </div>
              <Button to="/shop" variant="secondary" size="md">
                Shop all <ArrowRight size={16} />
              </Button>
            </div>
            <ProductGrid products={related} label="Related candles" />
          </div>
        </section>
      )}
    </>
  );
}
