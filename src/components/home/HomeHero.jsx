import Button from "../ui/Button.jsx";
import { ArrowRight, Batch, Flame, Leaf } from "../ui/Icons.jsx";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import { homeImages } from "../../data/home.js";
import "./HomeHero.css";

export default function HomeHero() {
  const { settings } = useWebsiteSettings();
  const { brand, home } = settings;

  return (
    <section className="home-hero">
      <div className="container home-hero__inner">
        <div className="home-hero__content">
          <span className="eyebrow">{home.heroEyebrow || `Hand-poured in ${brand.location}`}</span>
          <h1 className="home-hero__title">
            {home.heroTitle} <em>{home.heroEmphasis}</em>
          </h1>
          <p className="home-hero__lead">{home.heroLead}</p>

          <div className="home-hero__actions">
            <Button to="/shop" variant="primary" size="lg">
              {home.heroPrimaryLabel} <ArrowRight size={18} />
            </Button>
            <Button to="/about" variant="secondary" size="lg">
              {home.heroSecondaryLabel}
            </Button>
          </div>

          <div className="home-hero__trust">
            <div className="home-hero__rating">
              <Batch size={15} />
              <span>
                <strong>Small-batch</strong> hand-poured candles
              </span>
            </div>
            <span className="home-hero__divider" aria-hidden="true" />
            <p>
              <Leaf size={15} /> Thoughtfully scented
            </p>
          </div>
        </div>

        <div className="home-hero__visual">
          <div className="home-hero__frame grain-surface">
            <img
              src={homeImages.hero}
              alt="A handmade CraftBloom candle held in an artisan's linen apron"
              fetchPriority="high"
            />
          </div>

          <div className="home-hero__note">
            <span className="home-hero__note-icon">
              <Flame size={18} />
            </span>
            <span className="home-hero__note-text">
              <strong>Poured by hand</strong>
              <span>Small batches, made with love</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
