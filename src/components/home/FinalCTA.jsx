import Button from "../ui/Button.jsx";
import { ArrowRight } from "../ui/Icons.jsx";
import { homeImages } from "../../data/home.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./FinalCTA.css";

export default function FinalCTA() {
  const { settings } = useWebsiteSettings();

  return (
    <section className="final-cta grain-surface">
      <div className="final-cta__media" aria-hidden="true">
        <img src={homeImages.cta} alt="" loading="lazy" />
      </div>
      <div className="final-cta__overlay" aria-hidden="true" />

      <div className="container final-cta__inner">
        <span className="eyebrow">{settings.brand.tagline}</span>
        <h2>{settings.home.ctaTitle}</h2>
        <p>{settings.home.ctaIntro}</p>
        <div className="final-cta__actions">
          <Button to="/shop" variant="light" size="lg">
            Shop Collection <ArrowRight size={18} />
          </Button>
          <Button to="/contact" variant="outline-light" size="lg">
            Talk to us
          </Button>
        </div>
        <p className="final-cta__note">{settings.brand.shippingNote}</p>
      </div>
    </section>
  );
}
