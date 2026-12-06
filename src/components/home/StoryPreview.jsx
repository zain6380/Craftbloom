import Button from "../ui/Button.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import { ArrowRight, Check, Flame } from "../ui/Icons.jsx";
import { homeImages } from "../../data/home.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./StoryPreview.css";

const points = [
  {
    title: "Poured in small batches",
    text: "Every candle is hand-poured, trimmed and inspected before it's wrapped.",
  },
  {
    title: "A slower evening ritual",
    text: "Designed to bring a little calm to the end of an ordinary day.",
  },
  {
    title: "Scents with a point of view",
    text: "Blended for balance and made to feel at home in your space.",
  },
];

export default function StoryPreview() {
  const { settings } = useWebsiteSettings();

  return (
    <section className="section section--cream-deep story-preview">
      <div className="container story-preview__inner">
        <Reveal className="story-preview__visual grain-surface">
          <div className="story-preview__frame">
            <img
              src={homeImages.story}
              alt="A candle maker holding a freshly poured candle in the studio"
              loading="lazy"
            />
          </div>
          <div className="story-preview__badge">
            <span className="story-preview__badge-icon">
              <Flame size={17} />
            </span>
            <span>
              <strong>Est. 2021</strong>
              <span>{settings.brand.location}</span>
            </span>
          </div>
        </Reveal>

        <Reveal className="story-preview__content" delay={110}>
          <SectionHeading
            eyebrow="Our story"
            title={settings.home.storyTitle}
            intro={settings.home.storyIntro}
          />

          <ul className="story-preview__list">
            {points.map((point) => (
              <li key={point.title}>
                <span className="story-preview__check">
                  <Check size={15} />
                </span>
                <span>
                  <strong>{point.title}</strong>
                  <span>{point.text}</span>
                </span>
              </li>
            ))}
          </ul>

          <Button to="/about" variant="primary" size="md">
            Read our story <ArrowRight size={16} />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
