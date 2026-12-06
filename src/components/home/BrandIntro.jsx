import { Link } from "react-router-dom";
import { ArrowRight } from "../ui/Icons.jsx";
import { homeImages } from "../../data/home.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./BrandIntro.css";

export default function BrandIntro() {
  const { settings } = useWebsiteSettings();
  const { brandQuote, brandText } = settings.home;

  return (
    <section className="brand-intro">
      <div className="container brand-intro__inner">
        <div className="brand-intro__media grain-surface">
          <img
            src={homeImages.intro}
            alt="Handmade lavender candles arranged on a linen surface"
            loading="lazy"
          />
          <span className="brand-intro__caption">The studio · Rahim Yar Khan</span>
        </div>

        <div className="brand-intro__content">
          <span className="eyebrow">Our philosophy</span>
          <blockquote className="brand-intro__quote">“{brandQuote}”</blockquote>
          <p className="brand-intro__text">{brandText}</p>
          <Link className="brand-intro__link" to="/about">
            Read our story <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
