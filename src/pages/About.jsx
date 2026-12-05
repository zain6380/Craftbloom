import Button from "../components/ui/Button.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { ArrowRight } from "../components/ui/Icons.jsx";
import { business } from "../config/business.js";
import { teamMembers } from "../data/team.js";
import "./About.css";

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-hero__inner">
          <Reveal className="about-hero__content">
            <span className="eyebrow">CraftBloom</span>
            <h1>Small-batch candles, made for the moments that matter.</h1>
            <p>
              {business.shortDescription} Crafted with care in{" "}
              {business.location}.
            </p>
            <Button to="/shop" variant="primary" size="md">
              Explore the collection <ArrowRight size={16} />
            </Button>
          </Reveal>
          <Reveal className="about-hero__visual" delay={120}>
            <div className="about-hero__halo" />
            <img
              className="about-hero__art"
              src="/images/story.jpg"
              alt="A CraftBloom candle being prepared by hand"
            />
            <span className="about-hero__stamp">Made in {business.location}</span>
          </Reveal>
        </div>
      </section>

      <section className="section about-story">
        <div className="container about-story__grid">
          <Reveal className="about-story__text">
            <span className="eyebrow">Our story</span>
            <h2>A little more warmth in the everyday.</h2>
            <p>
              CraftBloom began with a simple idea: a thoughtfully made candle
              can turn an ordinary evening into a moment to slow down. From our
              home in {business.location}, we pour each batch with care and
              create fragrances for quiet nights, thoughtful gifts and the
              everyday in between.
            </p>
            <p>
              Our collection is intentionally small, so every scent has room to
              make its own impression.
            </p>
          </Reveal>
          <Reveal className="about-values" delay={100}>
            <h2>What matters to us</h2>
            <ul>
              <li>
                <span>01</span>
                <strong>Made by hand</strong>
                <p>Small batches, poured with care.</p>
              </li>
              <li>
                <span>02</span>
                <strong>Fragrance first</strong>
                <p>Scents chosen to shape the mood of a room.</p>
              </li>
              <li>
                <span>03</span>
                <strong>Made for moments</strong>
                <p>A little warmth for your everyday rituals.</p>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section section--cream-deep about-team" id="team">
        <div className="container">
          <Reveal className="about-team__heading">
            <span className="eyebrow">The people behind the pour</span>
            <h2>Meet the CraftBloom team.</h2>
            <p>A small team bringing our candle collection to life.</p>
          </Reveal>
          <div className="about-team__grid">
            {teamMembers.map((member, index) => (
              <Reveal key={member.id} delay={index * 80}>
                <article className="about-team__card" tabIndex={0}>
                  <figure className="about-team__image">
                    <img
                      src={member.image}
                      alt={`Demo photo for ${member.name}`}
                      loading="lazy"
                    />
                    <span className="about-team__demo">Demo photo</span>
                  </figure>
                  <div className="about-team__details">
                    <h3>{member.name}</h3>
                    <p>{member.designation}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-cta">
        <Reveal className="container about-cta__inner">
          <div>
            <span className="eyebrow">Find your favourite</span>
            <h2>Bring a little CraftBloom home.</h2>
          </div>
          <Button to="/shop" variant="secondary" size="md">
            Shop candles <ArrowRight size={16} />
          </Button>
        </Reveal>
      </section>
    </div>
  );
}
