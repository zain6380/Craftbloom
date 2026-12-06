import { useEffect, useState } from "react";
import Button from "../../components/ui/Button.jsx";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";

export default function AdminPromotions() {
  const { promotion, promotionError, publishPromotion } =
    useWebsiteSettings();
  const [announcement, setAnnouncement] = useState(promotion.message);
  const [enabled, setEnabled] = useState(promotion.isActive);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setAnnouncement(promotion.message);
    setEnabled(promotion.isActive);
  }, [promotion.message, promotion.isActive]);

  const handleSave = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await publishPromotion({ message: announcement, isActive: enabled });
      setNotice("Announcement promotion published.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Storefront campaign</span>
          <h1>Promotions</h1>
          <p>Publish or pause the message shown at the top of the website.</p>
        </div>
      </div>
      {promotionError && (
        <p className="admin-alert admin-alert--error" role="alert">
          Promotion settings unavailable: {promotionError}. Run the admin CMS SQL
          migration first.
        </p>
      )}
      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-alert admin-alert--success" role="status">
          {notice}
        </p>
      )}
      <form className="admin-panel admin-page" onSubmit={handleSave}>
        <label className="admin-field">
          <span>Announcement message</span>
          <textarea
            maxLength={300}
            onChange={(event) => setAnnouncement(event.target.value)}
            required
            rows={3}
            value={announcement}
          />
        </label>
        <label className="admin-check">
          <input
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
            type="checkbox"
          />
          <span>Show this message in the public announcement bar.</span>
        </label>
        <p className="admin-user-help">
          This edits the promotional message only. To change a product’s sale
          price or discount, edit that product in Products.
        </p>
        <div>
          <Button disabled={busy} type="submit">
            {busy ? "Publishing…" : "Publish promotion"}
          </Button>
        </div>
      </form>
    </div>
  );
}
