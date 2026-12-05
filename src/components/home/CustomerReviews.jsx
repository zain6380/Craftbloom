import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import Stars from "../ui/Stars.jsx";
import { testimonials } from "../../data/testimonials.js";
import "./CustomerReviews.css";

export default function CustomerReviews() {
  return (
    <section className="section customer-reviews">
      <div className="container">
        <div className="customer-reviews__head">
          <SectionHeading
            eyebrow="Customer reviews"
            title="A little glow, well received."
            intro="Real notes from the homes our candles have found — evenings slowed, rooms softened, gifts remembered."
          />

          <div className="customer-reviews__score">
            <strong>4.9</strong>
            <div>
              <Stars rating={5} showValue={false} size={15} />
              <span>from 1,200+ homes</span>
            </div>
          </div>
        </div>

        <div className="customer-reviews__grid">
          {testimonials.slice(0, 3).map((testimonial, index) => (
            <Reveal
              as="figure"
              key={testimonial.id}
              delay={index * 90}
              className="review-card"
            >
              <Stars rating={testimonial.rating} showValue={false} size={15} />
              <blockquote>“{testimonial.quote}”</blockquote>
              <figcaption>
                <span className="review-card__avatar" aria-hidden="true">
                  {testimonial.name.charAt(0)}
                </span>
                <span className="review-card__author">
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.location}</span>
                </span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
