import { useEffect, useState } from "react";
import Button from "../components/ui/Button.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { ArrowRight } from "../components/ui/Icons.jsx";
import { getPublicTeamMembers } from "../services/teamService.js";
import { useWebsiteSettings } from "../context/WebsiteSettingsContext.jsx";
import "./About.css";

export default function About() {
  const { settings } = useWebsiteSettings();
  const { about, brand } = settings;
  const [team, setTeam] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState("");

  useEffect(() => {
    let active = true;
    getPublicTeamMembers()
      .then((members) => {
        if (active) setTeam(members);
      })
      .catch((error) => {
        if (active) setTeamError(error.message);
      })
      .finally(() => {
        if (active) setTeamLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-hero__inner">
          <Reveal className="about-hero__content">
            <span className="eyebrow">CraftBloom</span>
            <h1>{about.heroTitle}</h1>
            <p>
              {brand.shortDescription} Crafted with care in {brand.location}.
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
            <span className="about-hero__stamp">Made in {brand.location}</span>
          </Reveal>
        </div>
      </section>

      <section className="section about-story">
        <div className="container about-story__grid">
          <Reveal className="about-story__text">
            <span className="eyebrow">Our story</span>
            <h2>{about.storyTitle}</h2>
            <p>{about.storyParagraph1}</p>
            <p>{about.storyParagraph2}</p>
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
            <h2>{about.teamTitle}</h2>
            <p>{about.teamIntro}</p>
          </Reveal>
          {teamLoading ? (
            <p className="about-team__state" role="status">
              Loading the team…
            </p>
          ) : teamError ? (
            <p className="about-team__state about-team__state--error" role="alert">
              Team profiles could not be loaded: {teamError}
            </p>
          ) : team.length === 0 ? (
            <p className="about-team__state">
              Team profiles will be added soon.
            </p>
          ) : (
            <div className="about-team__grid">
              {team.map((member, index) => {
                const initials = member.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase();

                return (
                  <Reveal key={member.id} delay={index * 80}>
                    <article className="about-team__card" tabIndex={0}>
                      <figure className="about-team__image">
                        {member.imageUrl ? (
                          <img
                            src={member.imageUrl}
                            alt={`${member.name}, ${member.designation}`}
                            loading="lazy"
                          />
                        ) : (
                          <div
                            className="about-team__placeholder"
                            aria-label={`No photo uploaded for ${member.name}`}
                          >
                            <span>{initials}</span>
                          </div>
                        )}
                      </figure>
                      <div className="about-team__details">
                        <h3>{member.name}</h3>
                        <p>{member.designation}</p>
                        {member.bio && (
                          <span className="about-team__bio">{member.bio}</span>
                        )}
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section about-cta">
        <Reveal className="container about-cta__inner">
          <div>
            <span className="eyebrow">Find your favourite</span>
            <h2>{about.ctaTitle}</h2>
          </div>
          <Button to="/shop" variant="secondary" size="md">
            Shop candles <ArrowRight size={16} />
          </Button>
        </Reveal>
      </section>
    </div>
  );
}
