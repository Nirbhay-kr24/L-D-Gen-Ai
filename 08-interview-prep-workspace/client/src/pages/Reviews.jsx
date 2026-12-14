import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Reviews({ profiles, selectedProfileId, onSelectProfile, refreshKey }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedProfileId) {
      setReviews([]);
      return;
    }
    setLoading(true);
    setError("");
    api(`/profiles/${selectedProfileId}/reviews`)
      .then(setReviews)
      .catch((err) => setError(err.message || "Failed to load feedback history."))
      .finally(() => setLoading(false));
  }, [selectedProfileId, refreshKey]);

  return (
    <>
      <h1>Feedback History</h1>
      <section className="panel">
        <label>
          Filter by Interview Profile
          <select
            value={selectedProfileId}
            onChange={(e) => onSelectProfile(e.target.value)}
          >
            <option value="">Select a profile</option>
            {profiles.map((p) => (
              <option key={p._id} value={p._id}>
                {p.role} ({p.experienceLevel})
              </option>
            ))}
          </select>
        </label>
      </section>

      {error && (
        <div role="alert" className="error">
          {error}
        </div>
      )}
      {loading && <p role="status">Loading saved reviews…</p>}

      <div className="cards">
        {reviews.map((rev) => (
          <article key={rev._id}>
            <span className="tag">
              {rev.rubricType || "conceptual"} ·{" "}
              {new Date(rev.createdAt).toLocaleString()}
            </span>
            <h2>{rev.question}</h2>
            <p>
              <strong>Your answer:</strong>
            </p>
            <p className="notes">{rev.answer}</p>
            <p>
              <strong>Evaluator feedback:</strong>
            </p>
            <p className="notes">{rev.feedback}</p>
          </article>
        ))}
      </div>
      {!loading && selectedProfileId && reviews.length === 0 && (
        <p>No saved answer reviews for this profile yet.</p>
      )}
    </>
  );
}
