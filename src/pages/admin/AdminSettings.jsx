import { useCallback, useEffect, useRef, useState } from "react";
import Button from "../../components/ui/Button.jsx";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import {
  getAdminTeamMembers,
  removeTeamMemberPhoto,
  updateTeamMemberProfile,
  updateTeamMemberPhoto,
} from "../../services/teamService.js";
import "../../styles/admin/admin-team-settings.css";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 5 * 1024 * 1024;

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function TeamPhotoCard({ member, isSaving, onSave, onRemove, onProfileSave }) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(member.imageUrl ?? "");
  const [error, setError] = useState("");
  const [profile, setProfile] = useState({
    name: member.name,
    designation: member.designation,
    bio: member.bio ?? "",
  });

  useEffect(() => {
    setProfile({
      name: member.name,
      designation: member.designation,
      bio: member.bio ?? "",
    });
  }, [member.name, member.designation, member.bio]);

  useEffect(() => {
    if (!file) {
      setPreview(member.imageUrl ?? "");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, member.imageUrl]);

  const handleFileChange = (event) => {
    const nextFile = event.target.files?.[0] ?? null;
    setError("");

    if (!nextFile) {
      setFile(null);
      return;
    }
    if (!allowedTypes.includes(nextFile.type)) {
      setError("Choose a JPG, PNG, or WebP photo.");
      event.target.value = "";
      return;
    }
    if (nextFile.size > maxImageSize) {
      setError("Photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setFile(nextFile);
  };

  const handleSave = async () => {
    setError("");
    try {
      await onSave(member, file);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const handleRemove = async () => {
    if (!window.confirm(`Remove ${member.name}'s photo from the website?`)) {
      return;
    }
    setError("");
    try {
      await onRemove(member);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (removeError) {
      setError(removeError.message);
    }
  };

  const handleProfileSave = async () => {
    setError("");
    try {
      await onProfileSave(member, profile);
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  return (
    <article className="admin-team-photo-card">
      <div className="admin-team-photo-card__preview">
        {preview ? (
          <img src={preview} alt={`${member.name} photo preview`} />
        ) : (
          <span aria-label="No photo uploaded">{getInitials(member.name)}</span>
        )}
      </div>

      <div className="admin-team-photo-card__content">
        <span className="admin-eyebrow">{member.designation}</span>
        <h2>{member.name}</h2>
        <label className="admin-field">
          <span>Name</span>
          <input
            maxLength={100}
            onChange={(event) =>
              setProfile((current) => ({ ...current, name: event.target.value }))
            }
            required
            value={profile.name}
          />
        </label>
        <label className="admin-field">
          <span>Role / title</span>
          <input
            maxLength={100}
            onChange={(event) =>
              setProfile((current) => ({
                ...current,
                designation: event.target.value,
              }))
            }
            required
            value={profile.designation}
          />
        </label>
        <label className="admin-field">
          <span>Short bio shown on hover</span>
          <textarea
            maxLength={500}
            onChange={(event) =>
              setProfile((current) => ({ ...current, bio: event.target.value }))
            }
            rows={3}
            value={profile.bio}
          />
        </label>
        <Button
          disabled={isSaving}
          onClick={handleProfileSave}
          size="sm"
          variant="secondary"
        >
          {isSaving ? "Saving…" : "Save profile"}
        </Button>
        <label className="admin-field">
          <span>{member.imageUrl ? "Change photo" : "Upload photo"}</span>
          <input
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            ref={fileInputRef}
            type="file"
          />
          <small>JPG, PNG, or WebP · maximum 5 MB.</small>
        </label>

        {error && (
          <p className="admin-alert admin-alert--error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-team-photo-card__actions">
          <Button
            disabled={!file || isSaving}
            onClick={handleSave}
            size="sm"
          >
            {isSaving ? "Saving…" : member.imageUrl ? "Save new photo" : "Upload photo"}
          </Button>
          {member.imageUrl && (
            <button
              className="admin-table-action admin-table-action--delete"
              disabled={isSaving}
              onClick={handleRemove}
              type="button"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function AdminSettings() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingId, setSavingId] = useState("");

  const loadMembers = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      setMembers(await getAdminTeamMembers());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleSave = async (member, file) => {
    setSavingId(member.id);
    setNotice("");
    setError("");
    try {
      const result = await updateTeamMemberPhoto(member, file);
      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? result.member : item
        )
      );
      setNotice(result.warning ?? `${member.name}'s photo was updated.`);
    } finally {
      setSavingId("");
    }
  };

  const handleRemove = async (member) => {
    setSavingId(member.id);
    setNotice("");
    setError("");
    try {
      const result = await removeTeamMemberPhoto(member);
      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? result.member : item
        )
      );
      setNotice(result.warning ?? `${member.name}'s photo was removed.`);
    } finally {
      setSavingId("");
    }
  };

  const handleProfileSave = async (member, profile) => {
    setSavingId(member.id);
    setNotice("");
    setError("");
    try {
      const updatedMember = await updateTeamMemberProfile(member, profile);
      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? updatedMember : item
        )
      );
      setNotice(`${updatedMember.name}'s profile was updated.`);
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Manage the About page</span>
          <h1>Website settings</h1>
          <p>
            Edit names, roles and hover bios; upload real photos for the About
            page.
          </p>
        </div>
      </div>

      {notice && (
        <p className="admin-alert admin-alert--success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <p>{error}</p>
          <Button onClick={loadMembers} size="sm" variant="secondary">
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <AdminLoader label="Loading team profiles…" />
      ) : members.length > 0 ? (
        <div className="admin-team-photo-grid">
          {members.map((member) => (
            <TeamPhotoCard
              isSaving={savingId === member.id}
              key={member.id}
              member={member}
              onRemove={handleRemove}
              onProfileSave={handleProfileSave}
              onSave={handleSave}
            />
          ))}
        </div>
      ) : (
        <section className="admin-panel admin-empty">
          <h2>No team profiles are set up yet.</h2>
          <p>Run the team photo SQL setup, then reload this page.</p>
        </section>
      )}
    </div>
  );
}
