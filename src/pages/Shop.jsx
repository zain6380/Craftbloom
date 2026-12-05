import { useEffect, useState } from "react";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import ProductGrid from "../components/ui/ProductGrid.jsx";
import Button from "../components/ui/Button.jsx";
import { ArrowRight } from "../components/ui/Icons.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { getPublicProducts } from "../services/productService.js";
import "./Shop.css";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPublicProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="shop-hero">
        <div className="container shop-hero__inner">
          <Reveal className="shop-hero__content">
            <span className="eyebrow">The collection</span>
            <h1>Candles for slow evenings and small celebrations.</h1>
            <p>
              Hand-poured fragrances, made in small batches in Rahim Yar Khan.
              Choose the scent that fits the moment.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section shop-body">
        <div className="container">
          <Reveal className="shop-intro">
            <div>
              <span className="eyebrow">Shop all</span>
              <h2>Find your favourite scent.</h2>
            </div>
            <p>
              Discover the latest small-batch fragrances and thoughtful gifts
              from our studio.
            </p>
          </Reveal>

          {error && (
            <p className="catalog-state catalog-state--error" role="alert">
              We could not load the collection: {error}
            </p>
          )}
          {loading ? (
            <p className="catalog-state" aria-live="polite">
              Loading the collection…
            </p>
          ) : products.length > 0 ? (
            <ProductGrid
              products={products}
              label="CraftBloom candles"
              className="shop-product-grid"
            />
          ) : (
            !error && (
              <p className="catalog-state">
                No products are available right now. Please check back soon.
              </p>
            )
          )}
        </div>
      </section>

      <section className="section section--cream-deep shop-help">
        <div className="container shop-help__inner">
          <Reveal className="shop-help__content">
            <SectionHeading
              eyebrow="Need a hand?"
              title="Not sure which scent to choose?"
              intro="Tell us the mood, the room or the person you're gifting, and we'll help you decide."
            />
            <Button to="/contact" variant="secondary" size="md">
              Ask for a recommendation <ArrowRight size={16} />
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
