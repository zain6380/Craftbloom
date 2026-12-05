import Button from "../ui/Button.jsx";
import { ArrowRight } from "../ui/Icons.jsx";
import { business } from "../../config/business.js";
import { homeImages } from "../../data/home.js";
import "./FinalCTA.css";

export default function FinalCTA() {
  return (
    <section className="final-cta grain-surface">
      <div className="final-cta__media" aria-hidden="true">
        <img src={homeImages.cta} alt="" loading="lazy" />
      </div>
      <div className="final-cta__overlay" aria-hidden="true" />

      <div className="container final-cta__inner">
        <span className="eyebrow">Light up your life</span>
        <h2>Bring Warmth Into Your Space.</h2>
        <p>
          Find the scent that fits your evening — or let us help you choose.
          Every candle is poured, wrapped and sent with care from our studio.
        </p>
        <div className="final-cta__actions">
          <Button to="/shop" variant="light" size="lg">
            Shop Collection <ArrowRight size={18} />
          </Button>
          <Button to="/contact" variant="outline-light" size="lg">
            Talk to us
          </Button>
        </div>
        <p className="final-cta__note">{business.shipping.note}</p>
      </div>
    </section>
  );
}
