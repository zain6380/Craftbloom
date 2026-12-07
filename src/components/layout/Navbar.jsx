import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { navLinks } from "../../config/business.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import { useCart } from "../../hooks/useCart.js";
import BrandMark from "../ui/BrandMark.jsx";
import { ArrowRight, Cart, Close, Menu } from "../ui/Icons.jsx";
import "./Navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, openCart } = useCart();
  const location = useLocation();
  const { settings } = useWebsiteSettings();
  const { email, location: businessLocation, phone } = settings.brand;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    document.body.classList.add("no-scroll");
    const handleKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const isActive = (to) => {
    const [target, hash] = to.split("#");
    const path = target || "/";

    if (path === "/") return location.pathname === "/";
    if (hash) {
      return location.pathname === path && location.hash === `#${hash}`;
    }
    if (path === "/about") {
      return location.pathname === "/about" && location.hash !== "#team";
    }
    return location.pathname === path;
  };

  return (
    <>
      <header className={`navbar ${scrolled ? "is-scrolled" : ""}`.trim()}>
        <div className="container navbar__inner">
          <BrandMark />

          <nav className="navbar__nav" aria-label="Primary">
            <ul>
              {navLinks.map((link) => {
                const active = isActive(link.to);
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className={active ? "is-active" : ""}
                      aria-current={active ? "page" : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="navbar__cart"
              onClick={openCart}
              aria-label={`Open shopping cart${count ? `, ${count} items` : ""}`}
            >
              <Cart size={22} />
              {count > 0 && (
                <span className="navbar__cart-count" aria-hidden="true">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>
            <span className="visually-hidden" aria-live="polite">
              {count} {count === 1 ? "item" : "items"} in cart
            </span>

            <button
              type="button"
              className="navbar__toggle"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      {createPortal(
        <>
          <div
            className={`mobile-menu__backdrop ${menuOpen ? "is-open" : ""}`.trim()}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />

          <aside
            id="mobile-menu"
            className={`mobile-menu ${menuOpen ? "is-open" : ""}`.trim()}
            aria-hidden={!menuOpen}
            aria-label="Mobile navigation"
          >
            <div className="mobile-menu__head">
              <BrandMark />
              <button
                type="button"
                className="mobile-menu__close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <Close size={22} />
              </button>
            </div>

            <nav aria-label="Mobile primary">
              <ul className="mobile-menu__nav">
                {navLinks.map((link, index) => {
                  const active = isActive(link.to);
                  return (
                    <li
                      key={link.to}
                      style={{ transitionDelay: `${index * 55}ms` }}
                    >
                      <Link
                        to={link.to}
                        className={active ? "is-active" : ""}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span>{link.label}</span>
                        <ArrowRight size={18} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mobile-menu__foot">
              <p className="mobile-menu__label">Visit or say hello</p>
              <p>{businessLocation}</p>
              <a href={`mailto:${email}`}>{email}</a>
              <a href={`tel:${phone.replace(/\s/g, "")}`}>
                {phone}
              </a>
            </div>
          </aside>
        </>,
        document.body
      )}
    </>
  );
}
