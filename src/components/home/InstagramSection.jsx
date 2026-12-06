import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import { ArrowRight, Instagram } from "../ui/Icons.jsx";
import { instagramPosts } from "../../data/home.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./InstagramSection.css";

export default function InstagramSection() {
  const { settings } = useWebsiteSettings();
  const { instagram } = settings.brand;
  const handle = new URL(instagram).pathname.split("/").filter(Boolean)[0];

  return (
    <section className="section section--cream-deep instagram-section">
      <div className="container">
        <div className="instagram-section__head">
          <SectionHeading
            eyebrow="On Instagram"
            title={settings.home.instagramTitle}
            intro={settings.home.instagramIntro}
          />
          <a
            className="instagram-section__handle"
            href={instagram}
            target="_blank"
            rel="noreferrer"
          >
            <Instagram size={18} />
            <span>{handle}</span>
            <ArrowRight size={15} />
          </a>
        </div>

        <div className="instagram-section__grid">
          {instagramPosts.map((post, index) => (
            <Reveal key={post.image} delay={index * 70}>
              <a
                className="instagram-section__tile"
                href={instagram}
                target="_blank"
                rel="noreferrer"
                aria-label={`${post.caption} — view CraftBloom on Instagram`}
              >
                <img src={post.image} alt={post.alt} loading="lazy" />
                <span className="instagram-section__overlay">
                  <Instagram size={22} />
                  <span>{post.caption}</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
