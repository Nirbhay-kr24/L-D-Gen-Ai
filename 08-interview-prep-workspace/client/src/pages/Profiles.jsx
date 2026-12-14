import React, { useState } from "react";

export default function Profiles({ profiles, selectedProfileId, onSelectProfile, onCreateProfile }) {
  const [role, setRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Intermediate");
  const [topicsInput, setTopicsInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setError("");
    const topics = topicsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (!role.trim() || topics.length === 0) {
      setError("Please provide a role and at least one comma-separated topic.");
      return;
    }

    setSaving(true);
    try {
      await onCreateProfile({
        role: role.trim(),
        experienceLevel,
        topics
      });
      setRole("");
      setTopicsInput("");
    } catch (err) {
      setError(err.message || "Failed to create profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Interview Profiles</h1>
      <section className="panel">
        <h2>Create a preparation profile</h2>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="formgrid">
            <label>
              Target Role
              <input
                required
                placeholder="e.g. Frontend Developer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </label>
            <label>
              Experience Level
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
          </div>
          <label>
            Topics (comma-separated)
            <input
              required
              placeholder="e.g. JavaScript, React, browser APIs"
              value={topicsInput}
              onChange={(e) => setTopicsInput(e.target.value)}
            />
          </label>
          <div className="actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Create Profile"}
            </button>
          </div>
        </form>
      </section>

      <div className="cards">
        {profiles.map((p) => (
          <article key={p._id} className={p._id === selectedProfileId ? "selected" : ""}>
            <span className="tag">{p.experienceLevel}</span>
            <h2>{p.role}</h2>
            <p>{p.topics.join(", ")}</p>
            <div className="actions">
              <button
                type="button"
                className={p._id === selectedProfileId ? "" : "secondary"}
                onClick={() => onSelectProfile(p._id)}
              >
                {p._id === selectedProfileId ? "Active Profile" : "Select Profile"}
              </button>
            </div>
          </article>
        ))}
      </div>
      {!profiles.length && <p>No interview profiles yet. Create one above to begin.</p>}
    </>
  );
}
