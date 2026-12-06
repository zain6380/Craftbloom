import { useEffect, useState } from "react";
import Button from "../ui/Button.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import ProductCard from "../ui/ProductCard.jsx";
import { ArrowRight } from "../ui/Icons.jsx";
import { getFeaturedProducts } from "../../services/productService.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./FeaturedProducts.css";

export default function FeaturedProducts() {
  const { settings } = useWebsiteSettings();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getFeaturedProducts()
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
    <section className="section section--cream-deep featured-products">
      <div className="container">
        <div className="featured-products__head">
          <SectionHeading
            eyebrow={settings.home.featuredEyebrow}
            title={settings.home.featuredTitle}
            intro={settings.home.featuredIntro}
          />
          <Button
            to="/shop"
            variant="secondary"
            size="md"
            className="featured-products__all"
          >
            Shop all candles <ArrowRight size={16} />
          </Button>
        </div>

        {error && (
          <p className="catalog-state catalog-state--error" role="alert">
            Featured products could not be loaded: {error}
          </p>
        )}
        {loading ? (
          <p className="catalog-state" aria-live="polite">
            Loading featured products…
          </p>
        ) : products.length > 0 ? (
          <div className="featured-products__grid">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={index * 90}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (
          !error && (
            <p className="catalog-state">
              There are no featured products right now.
            </p>
          )
        )}
      </div>
    </section>
  );
}
