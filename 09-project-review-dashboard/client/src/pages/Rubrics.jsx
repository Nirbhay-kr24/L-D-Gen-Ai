import React, { useState } from "react";

const DEFAULT_CRITERIA_TEXT = [
  "Functionality: Endpoints and core logic match requirements",
  "Validation: Request payloads and IDs are validated before writes",
  "Error handling: Appropriate HTTP status codes and safe messages",
  "Code organization: Clean separation of routes, controllers, and models"
].join("\n");

export default function Rubrics({ rubrics, onCreateRubric }) {
  const [title, setTitle] = useState("");
  const [assignmentInstructions, setAssignmentInstructions] = useState("");
  const [criteriaText, setCriteriaText] = useState(DEFAULT_CRITERIA_TEXT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setError("");

    const criteria = criteriaText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const sep = line.indexOf(":");
        if (sep === -1) {
          return { name: line, description: line };
        }
        return {
          name: line.slice(0, sep).trim(),
          description: line.slice(sep + 1).trim()
        };
      })
      .filter((c) => c.name && c.description);

    if (criteria.length === 0) {
      setError("Provide at least one criterion as 'Name: Description' per line.");
      return;
    }

    setSaving(true);
    try {
      await onCreateRubric({
        title: title.trim(),
        assignmentInstructions: assignmentInstructions.trim(),
        criteria
      });
      setTitle("");
      setAssignmentInstructions("");
    } catch (err) {
      setError(err.message || "Failed to save rubric.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Assignment Rubrics</h1>
      <section className="panel">
        <h2>Create Rubric</h2>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label>
            Rubric Title
            <input
              required
              placeholder="e.g. Express & Mongoose API Rubric"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Assignment Instructions
            <textarea
              required
              rows={3}
              placeholder="Describe what the assignment requires and what evidence to check..."
              value={assignmentInstructions}
              onChange={(e) => setAssignmentInstructions(e.target.value)}
            />
          </label>
          <label>
            Criteria (one per line, formatted as Name: Description)
            <textarea
              required
              rows={5}
              value={criteriaText}
              onChange={(e) => setCriteriaText(e.target.value)}
            />
          </label>
          <div className="actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save Rubric"}
            </button>
          </div>
        </form>
      </section>

      <div className="cards">
        {rubrics.map((r) => (
          <article key={r._id}>
            <span className="tag">{r.criteria.length} criteria</span>
            <h2>{r.title}</h2>
            <p>{r.assignmentInstructions}</p>
            <ul>
              {r.criteria.map((c, idx) => (
                <li key={idx}>
                  <strong>{c.name}:</strong> {c.description}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      {!rubrics.length && <p>No rubrics saved yet.</p>}
    </>
  );
}
