import { useEffect, useRef, useState } from "react";
import Button from "../../components/ui/Button.jsx";
import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import "../../styles/admin/admin-cms.css";

const homepageSections = [
  ["brandIntro", "Brand introduction"],
  ["featuredProducts", "Featured products"],
  ["whyChoose", "Why CraftBloom"],
  ["storyPreview", "Our story preview"],
  ["customerReviews", "Customer reviews"],
  ["instagram", "Instagram gallery"],
  ["finalCta", "Closing call to action"],
];

function Field({
  draft,
  section,
  field,
  label,
  onChange,
  type = "text",
  multiline = false,
  maxLength = 250,
  help,
}) {
  const value = draft[section][field];
  return (
    <label className="admin-field">
      <span>{label}</span>
      {multiline ? (
        <textarea
          maxLength={maxLength}
          onChange={(event) => onChange(section, field, event.target.value)}
          required
          rows={3}
          value={value}
        />
      ) : (
        <input
          maxLength={maxLength}
          onChange={(event) => onChange(section, field, event.target.value)}
          required
          type={type}
          value={value}
        />
      )}
      {help && <small>{help}</small>}
    </label>
  );
}

function FieldGrid({ children }) {
  return <div className="admin-cms-grid">{children}</div>;
}

function Toggle({ checked, label, onChange }) {
  return (
    <label className="admin-check admin-cms-toggle">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>{label}</span>
    </label>
  );
}

export default function AdminWebsiteEditor() {
  const { settings, loadError, save, saveLogo, clearLogo } =
    useWebsiteSettings();
  const [draft, setDraft] = useState(settings);
  const [dirty, setDirty] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const logoInput = useRef(null);

  useEffect(() => {
    if (!dirty) setDraft(settings);
  }, [dirty, settings]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(settings.brand.logoUrl);
      return undefined;
    }
    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile, settings.brand.logoUrl]);

  const update = (section, field, value) => {
    setDirty(true);
    setNotice("");
    setDraft((current) => ({
      ...current,
      [section]: { ...current[section], [field]: value },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    for (const field of ["instagram", "facebook"]) {
      try {
        const url = new URL(draft.brand[field]);
        if (url.protocol === "https:") continue;
      } catch {
        setError(`Enter a valid HTTPS ${field} link.`);
        return;
      }
      setError(`Enter a valid HTTPS ${field} link.`);
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      await save(draft);
      setDirty(false);
      setNotice("Website changes are now live.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const warning = await saveLogo(logoFile);
      setLogoFile(null);
      if (logoInput.current) logoInput.current.value = "";
      setNotice(warning ?? "Logo updated across the website.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogoRemove = async () => {
    if (!window.confirm("Remove the custom logo and use the CraftBloom mark?")) {
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const warning = await clearLogo();
      setLogoFile(null);
      if (logoInput.current) logoInput.current.value = "";
      setNotice(warning ?? "The original CraftBloom mark is now in use.");
    } catch (removeError) {
      setError(removeError.message);
    } finally {
      setBusy(false);
    }
  };

  const updateSectionVisibility = (key, value) => {
    setDirty(true);
    setDraft((current) => ({
      ...current,
      sections: { ...current.sections, [key]: value },
    }));
  };

  return (
    <form className="admin-page admin-cms-page" onSubmit={handleSave}>
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Storefront editor</span>
          <h1>Customize website</h1>
          <p>Changes you save are published on the public website immediately.</p>
        </div>
      </div>

      {loadError && (
        <div className="admin-alert admin-alert--error" role="alert">
          Website settings could not be loaded: {loadError}. Run
          {" "}supabase/admin-cms.sql after the existing schema and team-photo
          setup, then reload.
        </div>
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

      <section className="admin-panel admin-cms-section">
        <div className="admin-cms-section__heading">
          <span className="admin-eyebrow">Appearance</span>
          <h2>Colors, fonts, buttons and logo</h2>
        </div>
        <FieldGrid>
          {[
            ["background", "Page background"],
            ["surface", "Card / surface"],
            ["accent", "Accent color"],
            ["accentDeep", "Accent hover color"],
            ["text", "Body text"],
            ["heading", "Heading text"],
          ].map(([field, label]) => (
            <label className="admin-field admin-cms-color" key={field}>
              <span>{label}</span>
              <span className="admin-cms-color__row">
                <input
                  aria-label={label}
                  onChange={(event) =>
                    update("theme", field, event.target.value)
                  }
                  type="color"
                  value={draft.theme[field]}
                />
                <code>{draft.theme[field]}</code>
              </span>
            </label>
          ))}
          <label className="admin-field">
            <span>Heading font</span>
            <select
              onChange={(event) =>
                update("theme", "displayFont", event.target.value)
              }
              value={draft.theme.displayFont}
            >
              <option>Fraunces</option>
              <option>Georgia</option>
              <option>Arial</option>
              <option>Inter</option>
              <option>system-ui</option>
            </select>
          </label>
          <label className="admin-field">
            <span>Body font</span>
            <select
              onChange={(event) => update("theme", "bodyFont", event.target.value)}
              value={draft.theme.bodyFont}
            >
              <option>Inter</option>
              <option>Fraunces</option>
              <option>Georgia</option>
              <option>Arial</option>
              <option>system-ui</option>
            </select>
          </label>
          <label className="admin-field">
            <span>Button shape</span>
            <select
              onChange={(event) =>
                update("theme", "buttonRadius", event.target.value)
              }
              value={draft.theme.buttonRadius}
            >
              <option value="pill">Pill</option>
              <option value="rounded">Rounded</option>
              <option value="square">Square</option>
            </select>
          </label>
        </FieldGrid>
        <div className="admin-cms-logo">
          <div className="admin-cms-logo__preview">
            {logoPreview ? (
              <img src={logoPreview} alt="Website logo preview" />
            ) : (
              <span>CB</span>
            )}
          </div>
          <label className="admin-field">
            <span>Upload your logo</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setLogoFile(event.target.files?.[0] ?? null)
              }
              ref={logoInput}
              type="file"
            />
            <small>JPG, PNG, or WebP · maximum 5 MB.</small>
          </label>
          <div className="admin-cms-actions">
            <Button
              disabled={!logoFile || busy}
              onClick={handleLogoUpload}
              size="sm"
            >
              Save logo
            </Button>
            {settings.brand.logoUrl && (
              <button
                className="admin-table-action admin-table-action--delete"
                disabled={busy}
                onClick={handleLogoRemove}
                type="button"
              >
                Remove logo
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="admin-panel admin-cms-section">
        <div className="admin-cms-section__heading">
          <span className="admin-eyebrow">Business and footer</span>
          <h2>Brand details, contact links and footer</h2>
        </div>
        <FieldGrid>
          <Field draft={draft} section="brand" field="name" label="Business name" onChange={update} />
          <Field draft={draft} section="brand" field="tagline" label="Tagline" onChange={update} />
          <Field draft={draft} section="brand" field="location" label="Location" onChange={update} />
          <Field draft={draft} section="brand" field="email" label="Contact email" onChange={update} type="email" />
          <Field draft={draft} section="brand" field="phone" label="Phone" onChange={update} />
          <Field draft={draft} section="brand" field="whatsapp" label="WhatsApp number" onChange={update} />
          <Field draft={draft} section="brand" field="addressLine1" label="Address line 1" onChange={update} />
          <Field draft={draft} section="brand" field="addressLine2" label="Address line 2" onChange={update} />
          <Field draft={draft} section="brand" field="hours" label="Opening hours" onChange={update} />
          <Field draft={draft} section="brand" field="instagram" label="Instagram URL (HTTPS)" onChange={update} type="url" />
          <Field draft={draft} section="brand" field="facebook" label="Facebook URL (HTTPS)" onChange={update} type="url" />
          <Field
            draft={draft}
            section="brand"
            field="shortDescription"
            label="Footer brand description"
            onChange={update}
            multiline
            maxLength={1000}
          />
          <Field
            draft={draft}
            section="brand"
            field="shippingNote"
            label="Shipping note shown on the homepage"
            onChange={update}
            maxLength={300}
          />
        </FieldGrid>
        <FieldGrid>
          <Field draft={draft} section="footer" field="newsletterTitle" label="Footer newsletter heading" onChange={update} />
          <Field
            draft={draft}
            section="footer"
            field="newsletterIntro"
            label="Footer newsletter description"
            onChange={update}
            multiline
            maxLength={500}
          />
          <Field
            draft={draft}
            section="footer"
            field="paymentMethodsText"
            label="Payment options (comma-separated)"
            onChange={update}
          />
        </FieldGrid>
      </section>

      <section className="admin-panel admin-cms-section">
        <div className="admin-cms-section__heading">
          <span className="admin-eyebrow">Homepage</span>
          <h2>Edit the main homepage copy</h2>
        </div>
        <FieldGrid>
          <Field draft={draft} section="home" field="heroEyebrow" label="Hero eyebrow" onChange={update} />
          <Field draft={draft} section="home" field="heroTitle" label="Hero heading" onChange={update} />
          <Field draft={draft} section="home" field="heroEmphasis" label="Hero emphasized heading" onChange={update} />
          <Field draft={draft} section="home" field="heroPrimaryLabel" label="Primary button" onChange={update} />
          <Field draft={draft} section="home" field="heroSecondaryLabel" label="Secondary button" onChange={update} />
          <Field draft={draft} section="home" field="heroLead" label="Hero description" onChange={update} multiline maxLength={500} />
          <Field draft={draft} section="home" field="brandQuote" label="Brand quote" onChange={update} multiline />
          <Field draft={draft} section="home" field="brandText" label="Brand introduction" onChange={update} multiline maxLength={1000} />
          <Field draft={draft} section="home" field="featuredEyebrow" label="Featured eyebrow" onChange={update} />
          <Field draft={draft} section="home" field="featuredTitle" label="Featured products heading" onChange={update} />
          <Field draft={draft} section="home" field="featuredIntro" label="Featured products description" onChange={update} multiline />
          <Field draft={draft} section="home" field="whyTitle" label="Why CraftBloom heading" onChange={update} />
          <Field draft={draft} section="home" field="whyIntro" label="Why CraftBloom description" onChange={update} multiline />
          <Field draft={draft} section="home" field="storyTitle" label="Story section heading" onChange={update} />
          <Field draft={draft} section="home" field="storyIntro" label="Story section description" onChange={update} multiline />
          <Field draft={draft} section="home" field="reviewsTitle" label="Reviews heading" onChange={update} />
          <Field draft={draft} section="home" field="reviewsIntro" label="Reviews description" onChange={update} multiline />
          <Field draft={draft} section="home" field="instagramTitle" label="Instagram heading" onChange={update} />
          <Field draft={draft} section="home" field="instagramIntro" label="Instagram description" onChange={update} multiline />
          <Field draft={draft} section="home" field="ctaTitle" label="Closing section heading" onChange={update} />
          <Field draft={draft} section="home" field="ctaIntro" label="Closing section description" onChange={update} multiline />
        </FieldGrid>
        <h3 className="admin-cms-subheading">Show or hide homepage sections</h3>
        <div className="admin-cms-toggle-grid">
          {homepageSections.map(([key, label]) => (
            <Toggle
              checked={draft.sections[key]}
              key={key}
              label={label}
              onChange={(value) => updateSectionVisibility(key, value)}
            />
          ))}
        </div>
      </section>

      <section className="admin-panel admin-cms-section">
        <div className="admin-cms-section__heading">
          <span className="admin-eyebrow">About page</span>
          <h2>Story and team section</h2>
        </div>
        <FieldGrid>
          <Field draft={draft} section="about" field="heroTitle" label="About page headline" onChange={update} multiline />
          <Field draft={draft} section="about" field="storyTitle" label="Story heading" onChange={update} />
          <Field draft={draft} section="about" field="storyParagraph1" label="Story paragraph 1" onChange={update} multiline maxLength={1500} />
          <Field draft={draft} section="about" field="storyParagraph2" label="Story paragraph 2" onChange={update} multiline maxLength={1500} />
          <Field draft={draft} section="about" field="teamTitle" label="Team heading" onChange={update} />
          <Field draft={draft} section="about" field="teamIntro" label="Team description" onChange={update} multiline />
          <Field draft={draft} section="about" field="ctaTitle" label="Closing heading" onChange={update} />
        </FieldGrid>
      </section>

      <section className="admin-panel admin-cms-section">
        <div className="admin-cms-section__heading">
          <span className="admin-eyebrow">Contact page</span>
          <h2>Contact page copy</h2>
        </div>
        <FieldGrid>
          <Field draft={draft} section="contact" field="heroEyebrow" label="Contact eyebrow" onChange={update} />
          <Field draft={draft} section="contact" field="heroTitle" label="Contact headline" onChange={update} />
          <Field draft={draft} section="contact" field="heroIntro" label="Contact introduction" onChange={update} multiline />
          <Field draft={draft} section="contact" field="infoTitle" label="Contact details heading" onChange={update} />
          <Field draft={draft} section="contact" field="formTitle" label="Message form heading" onChange={update} />
          <Field draft={draft} section="contact" field="formIntro" label="Message form description" onChange={update} multiline />
        </FieldGrid>
      </section>

      <div className="admin-cms-publish">
        <span>{dirty ? "Unsaved changes" : "All changes are saved"}</span>
        <Button disabled={busy || !dirty} type="submit">
          {busy ? "Publishing…" : "Publish changes"}
        </Button>
      </div>
    </form>
  );
}
