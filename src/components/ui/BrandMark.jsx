import { Link } from "react-router-dom";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./BrandMark.css";

export default function BrandMark({ light = false, showTag = true, className = "" }) {
  const { settings } = useWebsiteSettings();
  const { name, tagline, logoUrl } = settings.brand;

  return (
    <Link
      to="/"
      className={`brand ${light ? "brand--light" : ""} ${className}`.trim()}
      aria-label={`${name} — home`}
    >
      {logoUrl ? (
        <img className="brand__logo" src={logoUrl} alt="" />
      ) : (
        <span className="brand__mark" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="currentColor" opacity="0.16" />
            <rect
              x="1.2"
              y="1.2"
              width="37.6"
              height="37.6"
              rx="10"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.4"
            />
            <path
              d="M20 7.5c3.9 4.7 6.1 7.9 6.1 11.1a6.1 6.1 0 1 1-12.2 0c0-3.2 2.2-6.4 6.1-11.1Z"
              fill="currentColor"
            />
            <path
              d="M20 15.6c1.9 2.4 2.9 3.9 2.9 5.4a2.9 2.9 0 1 1-5.8 0c0-1.5 1-3 2.9-5.4Z"
              fill="#fdf5e6"
            />
            <rect x="14" y="27" width="12" height="5.4" rx="1.8" fill="currentColor" opacity="0.55" />
          </svg>
        </span>
      )}
      <span className="brand__text">
        <span className="brand__name">{name}</span>
        {showTag && <span className="brand__tag">{tagline}</span>}
      </span>
    </Link>
  );
}
