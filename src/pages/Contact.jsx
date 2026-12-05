import { useState } from "react";
import Button from "../components/ui/Button.jsx";
import {
  Instagram,
  Mail,
  Phone,
  Pin,
  WhatsApp,
} from "../components/ui/Icons.jsx";
import { business } from "../config/business.js";
import { openWhatsApp } from "../utils/whatsapp.js";
import "./Contact.css";

export default function Contact() {
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = [
      `Hello ${business.name}, I have a question.`,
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
          <span className="eyebrow">We’re here to help</span>
          <h1>Let’s talk candles.</h1>
          <p>
            Questions about a scent, an order or a gift? Send us a note and
            we’ll be happy to help.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <aside className="contact-info">
            <div>
              <span className="eyebrow">Get in touch</span>
              <h2>We’d love to hear from you.</h2>
            </div>

            <div className="contact-info__list">
              <div className="contact-card">
                <span className="contact-card__icon"><Mail size={18} /></span>
                <span>
                  <span className="contact-card__label">Email</span>
                  <a href={`mailto:${business.email}`}>{business.email}</a>
                </span>
              </div>

              <div className="contact-card">
                <span className="contact-card__icon"><WhatsApp size={18} /></span>
                <span>
                  <span className="contact-card__label">WhatsApp</span>
                  <a
                    href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {business.whatsapp}
                  </a>
                </span>
              </div>

              <div className="contact-card">
                <span className="contact-card__icon"><Pin size={18} /></span>
                <span>
                  <span className="contact-card__label">Studio</span>
                  <span className="contact-card__value">
                    {business.address.line1}, {business.location}
                  </span>
                </span>
              </div>

              <div className="contact-card">
                <span className="contact-card__icon"><Phone size={18} /></span>
                <span>
                  <span className="contact-card__label">Hours</span>
                  <span className="contact-card__value">{business.hours}</span>
                </span>
              </div>
            </div>

            <div className="contact-socials">
              <p>Follow along</p>
              <div className="contact-socials__links">
                <a
                  href={business.social.instagram}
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
              <h2>Send us a message</h2>
              <p>Submitting opens a WhatsApp draft for you to send.</p>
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
