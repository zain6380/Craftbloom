export default function AdminLoader({ label = "Loading…", compact = false }) {
  return (
    <div
      aria-live="polite"
      className={`admin-loader${compact ? " admin-loader--compact" : ""}`}
      role="status"
    >
      <span className="admin-loader__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
