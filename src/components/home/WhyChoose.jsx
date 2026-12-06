import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import { Batch, Flame, Gift, Leaf } from "../ui/Icons.jsx";
import { whyChoose } from "../../data/home.js";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "./WhyChoose.css";

const iconMap = {
  batch: Batch,
  leaf: Leaf,
  flame: Flame,
  gift: Gift,
};

export default function WhyChoose() {
  const { settings } = useWebsiteSettings();

  return (
    <section className="section why-choose">
      <div className="container">
        <SectionHeading
          eyebrow="Why CraftBloom"
          title={settings.home.whyTitle}
          intro={settings.home.whyIntro}
          align="center"
        />

        <div className="why-choose__grid">
          {whyChoose.map((feature, index) => {
            const Icon = iconMap[feature.icon] ?? Flame;
            return (
              <Reveal
                as="article"
                key={feature.title}
                delay={index * 80}
                className="why-choose__card"
              >
                <span className="why-choose__index">0{index + 1}</span>
                <span className="why-choose__icon">
                  <Icon size={22} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
