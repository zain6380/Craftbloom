import "./SectionHeading.css";

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  as: Tag = "h2",
  className = "",
  children,
}) {
  return (
    <div className={`section-heading section-heading--${align} ${className}`.trim()}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <Tag className="section-heading__title">{title}</Tag>
      {intro && <p className="section-heading__intro">{intro}</p>}
      {children}
    </div>
  );
}
