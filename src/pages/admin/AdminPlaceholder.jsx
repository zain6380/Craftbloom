export default function AdminPlaceholder({ title, eyebrow, description }) {
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      <section className="admin-panel admin-coming-soon">
        <span className="admin-coming-soon__mark" aria-hidden="true">
          CB
        </span>
        <h2>This section is ready for a future update.</h2>
        <p>
          It is visible only to authorized admins. Product management is
          available now.
        </p>
      </section>
    </div>
  );
}
