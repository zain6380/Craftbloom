import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { navLinks } from "../../config/business.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import { getPublicProducts } from "../../services/productService.js";
import BrandMark from "../ui/BrandMark.jsx";
import Newsletter from "../ui/Newsletter.jsx";
import {
  Facebook,
  Instagram,
  Mail,
  Phone,
  Pin,
  WhatsApp,
} from "../ui/Icons.jsx";
import "./Footer.css";

export default function Footer() {
  const year = new Date().getFullYear();
  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState("");
  const { settings } = useWebsiteSettings();
  const { brand } = settings;
  const whatsappUrl = `https://wa.me/${brand.whatsapp.replace(/\D/g, "")}`;

  useEffect(() => {
    let active = true;
    getPublicProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((error) => {
        if (active) setProductsError(error.message);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <BrandMark light showTag={false} />
            <p className="footer__tagline">{brand.tagline}</p>
            <p className="footer__blurb">{brand.shortDescription}</p>

            <div
              className="footer__socials"
              role="group"
              aria-label="CraftBloom social profiles"
            >
              <a
                href={brand.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="CraftBloom on Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="CraftBloom on WhatsApp"
              >
                <WhatsApp size={18} />
              </a>
              <a
                href={brand.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="CraftBloom on Facebook"
              >
                <Facebook size={18} />
              </a>
            </div>

            <a
              className="footer__whatsapp"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsApp size={17} />
              Chat with us on WhatsApp
            </a>
          </div>

          <div className="footer__cols">
            <div className="footer__col">
              <h3>Shop</h3>
              <ul>
                <li>
                  <Link to="/shop">All Candles</Link>
                </li>
                {products.map((product) => (
                  <li key={product.id}>
                    <Link to={`/product/${product.slug}`}>{product.name}</Link>
                  </li>
                ))}
                {productsError && (
                  <li className="footer__catalog-error" role="alert">
                    Product links could not be loaded.
                  </li>
                )}
              </ul>
            </div>

            <div className="footer__col">
              <h3>Explore</h3>
              <ul>
                {navLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/contact">Shipping &amp; Returns</Link>
                </li>
              </ul>
            </div>

            <div className="footer__col footer__col--contact">
              <h3>Visit</h3>
              <ul className="footer__contact-list">
                <li>
                  <Pin size={16} />
                  <span>
                    {brand.addressLine1}, {brand.addressLine2}
                  </span>
                </li>
                <li>
                  <Mail size={16} />
                  <a href={`mailto:${brand.email}`}>{brand.email}</a>
                </li>
                <li>
                  <Phone size={16} />
                  <a href={`tel:${brand.phone.replace(/\s/g, "")}`}>
                    {brand.phone}
                  </a>
                </li>
              </ul>
              <p className="footer__hours">{brand.hours}</p>
            </div>
          </div>
        </div>

        <div className="footer__newsletter">
          <div>
            <h3>{settings.footer.newsletterTitle}</h3>
            <p>{settings.footer.newsletterIntro}</p>
          </div>
          <Newsletter />
        </div>

        <div className="footer__meta">
          <div className="footer__payments">
            <span className="footer__meta-label">Payment options</span>
            <ul
              className="footer__pay-list"
              aria-label="Accepted payment methods"
            >
              {settings.footer.paymentMethodsText
                .split(",")
                .map((payment) => payment.trim())
                .filter(Boolean)
                .map((payment) => (
                <li key={payment}>{payment}</li>
              ))}
            </ul>
          </div>

          <div className="footer__follow">
            <span className="footer__meta-label">Follow along</span>
            <div className="footer__follow-links">
              <a
                href={brand.instagram}
                target="_blank"
                rel="noreferrer"
              >
                <Instagram size={16} />
                Instagram
              </a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                <WhatsApp size={16} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {year} {brand.name}. All rights reserved.</p>
          <p className="footer__made">
            Made with love in Pakistan · Hand-poured in {brand.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
