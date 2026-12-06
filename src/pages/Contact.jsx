import { useState } from "react";
import Button from "../components/ui/Button.jsx";
import {
  Instagram,
  Mail,
  Phone,
  Pin,
  WhatsApp,
} from "../components/ui/Icons.jsx";
import { useWebsiteSettings } from "../context/WebsiteSettingsContext.jsx";
import { openWhatsApp } from "../utils/whatsapp.js";
import "./Contact.css";

export default function Contact() {
  const { settings } = useWebsiteSettings();
  const { brand, contact } = settings;
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = [
      `Hello ${brand.name}, I have a question.`,
      "",
      `Name: ${formData.get("fullName")}`,
      `Email: ${formData.get("email")}`,
      `WhatsApp: ${formData.get("whatsapp")}`,
      "",
      `Message: ${formData.get("message")}`,
    ].join("\n");

    setWhatsappUrl(openWhatsApp(message));
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="container contact-hero__inner">
          <span className="eyebrow">{contact.heroEyebrow}</span>
          <h1>{contact.heroTitle}</h1>
          <p>{contact.heroIntro}</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <aside className="contact-info">
            <div>
              <span className="eyebrow">Get in touch</span>
              <h2>{contact.infoTitle}</h2>
            </div>

            <div className="contact-info__list">
              <div className="contact-card">
                <span className="contact-card__icon"><Mail size={18} /></span>
                <span>
                  <span className="contact-card__label">Email</span>
                  <a href={`mailto:${brand.email}`}>{brand.email}</a>
                </span>
              </div>

              <div className="contact-card">
                <span className="contact-card__icon"><WhatsApp size={18} /></span>
                <span>
                  <span className="contact-card__label">WhatsApp</span>
                  <a
                    href={`https://wa.me/${brand.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {brand.whatsapp}
                  </a>
                </span>
              </div>

              <div className="contact-card">
                <span className="contact-card__icon"><Pin size={18} /></span>
                <span>
                  <span className="contact-card__label">Studio</span>
                  <span className="contact-card__value">
                    {brand.addressLine1}, {brand.location}
                  </span>
                </span>
              </div>

              <div className="contact-card">
                <span className="contact-card__icon"><Phone size={18} /></span>
                <span>
                  <span className="contact-card__label">Hours</span>
                  <span className="contact-card__value">{brand.hours}</span>
                </span>
              </div>
            </div>

            <div className="contact-socials">
              <p>Follow along</p>
              <div className="contact-socials__links">
                <a
                  href={brand.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="CraftBloom on Instagram"
                >
                  <Instagram size={18} />
                </a>
              </div>
            </div>
          </aside>

          <div className="contact-form-wrap">
            <div className="contact-form__head">
              <h2>{contact.formTitle}</h2>
              <p>{contact.formIntro}</p>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form__row">
                <div className="field">
                  <label htmlFor="contact-name">Full name</label>
                  <input
                    id="contact-name"
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="contact-whatsapp">WhatsApp number</label>
                <input
                  id="contact-whatsapp"
                  type="tel"
                  name="whatsapp"
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                />
              </div>

              <Button type="submit" variant="primary" size="md">
                <WhatsApp size={17} />
                Prepare WhatsApp message
              </Button>

              {whatsappUrl && (
                <p className="contact-form__note" role="status">
                  WhatsApp should open in a new tab. If it didn’t,{" "}
                  <a href={whatsappUrl} target="_blank" rel="noreferrer">
                    open your prepared message here
                  </a>
                  .
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
