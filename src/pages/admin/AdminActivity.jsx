import { useCallback, useEffect, useState } from "react";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import Button from "../../components/ui/Button.jsx";
import { getAdminActivity } from "../../services/adminActivityService.js";
import "../../styles/admin/admin-activity.css";

const actionLabels = {
  INSERT: "Created",
  UPDATE: "Updated",
  DELETE: "Deleted",
  CREATE: "Created",
  INVITE_SENT: "Invite sent",
  ACCESS_GRANTED: "Access granted",
  SET_PASSWORD: "Password set",
  ROLE_UPDATE: "Role updated",
  ACCESS_REMOVED: "Access removed",
};

function formatLabel(value) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatValue(value) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";

  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text.length > 180 ? `${text.slice(0, 177)}…` : text;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : new Intl.DateTimeFormat("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function ActivityChanges({ changes }) {
  const entries = Object.entries(changes ?? {});
  if (!entries.length) {
    return (
      <span className="admin-activity__no-details">No field details</span>
    );
  }

  return (
    <details className="admin-activity__details">
      <summary>
        {entries.length} changed {entries.length === 1 ? "field" : "fields"}
      </summary>
      <div className="admin-activity__change-list">
        {entries.map(([field, change]) => (
          <div className="admin-activity__change" key={field}>
            <strong>{formatLabel(field)}</strong>
            <span>
              {formatValue(change?.before)} <span aria-hidden="true">→</span>{" "}
              {formatValue(change?.after)}
            </span>
          </div>
        ))}
      </div>
    </details>
  );
}

export default function AdminActivity() {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setActivity(await getAdminActivity());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  return (
    <div className="admin-page admin-activity-page">
      <header className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Workspace oversight</span>
          <h1>Activity log</h1>
          <p>
            Review who changed products, website content, team details, and
            access.
          </p>
        </div>
        <Button disabled={loading} onClick={loadActivity} variant="secondary">
          {loading ? "Refreshing…" : "Refresh"}
        </Button>
      </header>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <p>{error}</p>
          <Button onClick={loadActivity} size="sm" variant="secondary">
            Try again
          </Button>
        </div>
      )}

      <section className="admin-panel admin-activity-panel">
        {loading ? (
          <AdminLoader label="Loading activity…" />
        ) : activity.length ? (
          <>
            <div className="admin-activity__caption">
              Showing the latest {activity.length} events, up to 200.
            </div>
            <div className="admin-activity__table-wrap">
              <table className="admin-activity__table">
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Who</th>
                    <th scope="col">Action</th>
                    <th scope="col">Record</th>
                    <th scope="col">What changed</th>
                  </tr>
                </thead>
                <tbody>
                  {activity.map((entry) => (
                    <tr key={entry.id}>
                      <td className="admin-activity__date">
                        {formatDate(entry.created_at)}
                      </td>
                      <td className="admin-activity__actor">
                        {entry.actor_email || "System"}
                      </td>
                      <td>
                        <span className="admin-activity__action">
                          {actionLabels[entry.action] ??
                            formatLabel(entry.action)}
                        </span>
                      </td>
                      <td>
                        <strong>
                          {entry.record_label || entry.record_id || "—"}
                        </strong>
                        <small>{formatLabel(entry.entity_type)}</small>
                      </td>
                      <td>
                        <ActivityChanges changes={entry.changes} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : error ? (
          <div className="admin-empty">
            <h2>Activity could not be loaded.</h2>
            <p>Use the error above to check the database setup or connection.</p>
          </div>
        ) : (
          <div className="admin-empty">
            <h2>No activity has been recorded yet.</h2>
            <p>
              New admin changes will appear here after the audit migration is
              applied.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
