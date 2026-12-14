import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Submissions({
  rubrics,
  submissions,
  onCreateSubmission,
  onSubmissionUpdated
}) {
  const [rubricId, setRubricId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [summary, setSummary] = useState("");
  const [codeExcerpt, setCodeExcerpt] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [selectedId, setSelectedId] = useState("");
  const [reviews, setReviews] = useState([]);
  const [editableFeedback, setEditableFeedback] = useState({});
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [approvingId, setApprovingId] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    if (!rubricId && rubrics.length > 0) {
      setRubricId(rubrics[0]._id);
    }
  }, [rubrics, rubricId]);

  useEffect(() => {
    if (!selectedId && submissions.length > 0) {
      setSelectedId(submissions[0]._id);
    }
  }, [submissions, selectedId]);

  useEffect(() => {
    setReviewError("");
    if (!selectedId) {
      setReviews([]);
      return;
    }
    setLoadingReviews(true);
    api(`/submissions/${selectedId}/reviews`)
      .then((list) => {
        setReviews(list);
        const edits = {};
        for (const rev of list) {
          if (rev.status === "draft") {
            edits[rev._id] = rev.draftFeedback;
          }
        }
        setEditableFeedback(edits);
      })
      .catch((err) => setReviewError(err.message || "Failed to load reviews."))
      .finally(() => setLoadingReviews(false));
  }, [selectedId]);

  const selectedSubmission = submissions.find((s) => s._id === selectedId);

  async function handleCreateSubmission(e) {
    e.preventDefault();
    if (creating) return;
    setCreateError("");
    setCreating(true);
    try {
      const created = await onCreateSubmission({
        rubricId,
        projectName: projectName.trim(),
        summary: summary.trim(),
        codeExcerpt: codeExcerpt.trim()
      });
      setProjectName("");
      setSummary("");
      setCodeExcerpt("");
      setSelectedId(created._id);
    } catch (err) {
      setCreateError(err.message || "Failed to create submission.");
    } finally {
      setCreating(false);
    }
  }

  async function handleGenerateDraft() {
    if (!selectedId || generatingDraft) return;
    setGeneratingDraft(true);
    setReviewError("");
    try {
      const draft = await api(`/submissions/${selectedId}/reviews`, "POST");
      setReviews((prev) => [draft, ...prev]);
      setEditableFeedback((prev) => ({
        ...prev,
        [draft._id]: draft.draftFeedback
      }));
    } catch (err) {
      setReviewError(err.message || "Failed to generate draft review.");
    } finally {
      setGeneratingDraft(false);
    }
  }

  async function handleApprove(reviewId) {
    const finalFeedback = (editableFeedback[reviewId] || "").trim();
    if (!finalFeedback || approvingId) return;
    setApprovingId(reviewId);
    setReviewError("");
    try {
      const updated = await api(`/reviews/${reviewId}/approve`, "PATCH", {
        finalFeedback
      });
      setReviews((prev) => prev.map((r) => (r._id === reviewId ? updated : r)));
      if (onSubmissionUpdated) {
        await onSubmissionUpdated();
      }
    } catch (err) {
      setReviewError(err.message || "Failed to approve review.");
    } finally {
      setApprovingId("");
    }
  }

  return (
    <>
      <h1>Submissions &amp; Review</h1>

      <section className="panel">
        <h2>New Synthetic Submission</h2>
        {createError && (
          <div role="alert" className="error">
            {createError}
          </div>
        )}
        <form onSubmit={handleCreateSubmission}>
          <div className="formgrid">
            <label>
              Rubric
              <select
                required
                value={rubricId}
                onChange={(e) => setRubricId(e.target.value)}
              >
                <option value="">Select a rubric</option>
                {rubrics.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Project Name
              <input
                required
                placeholder="e.g. Synthetic Notes API"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </label>
          </div>
          <label>
            Submission Summary
            <textarea
              required
              rows={3}
              placeholder="Summarize what the synthetic submission implements..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </label>
          <label>
            Code Excerpt (optional)
            <textarea
              rows={5}
              placeholder="Paste selected code excerpt (leave blank to test missing-evidence handling)..."
              value={codeExcerpt}
              onChange={(e) => setCodeExcerpt(e.target.value)}
            />
          </label>
          <div className="actions">
            <button type="submit" disabled={creating || !rubricId}>
              {creating ? "Saving…" : "Save Submission"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Select Submission to Review</h2>
        <div className="cards">
          {submissions.map((sub) => (
            <article
              key={sub._id}
              className={sub._id === selectedId ? "selected" : ""}
            >
              <span className={`tag ${sub.status === "reviewed" ? "approved" : ""}`}>
                {sub.status}
              </span>
              <h2>{sub.projectName}</h2>
              <p>
                <strong>Rubric:</strong> {sub.rubricId?.title || "Unknown"}
              </p>
              <p>{sub.summary}</p>
              <div className="actions">
                <button
                  type="button"
                  className={sub._id === selectedId ? "" : "secondary"}
                  onClick={() => setSelectedId(sub._id)}
                >
                  {sub._id === selectedId ? "Selected" : "Review"}
                </button>
              </div>
            </article>
          ))}
        </div>
        {!submissions.length && <p>No submissions yet.</p>}
      </section>

      {selectedSubmission && (
        <section className="panel">
          <div className="line">
            <div>
              <span className={`tag ${selectedSubmission.status === "reviewed" ? "approved" : ""}`}>
                {selectedSubmission.status}
              </span>
              <h2>Reviews for: {selectedSubmission.projectName}</h2>
            </div>
            <button
              type="button"
              disabled={generatingDraft}
              onClick={handleGenerateDraft}
            >
              {generatingDraft
                ? "Generating AI Draft…"
                : reviews.length > 0
                  ? "Generate Another Draft (Compare)"
                  : "Generate AI Draft Review"}
            </button>
          </div>

          {selectedSubmission.codeExcerpt && (
            <details>
              <summary>Submitted code excerpt</summary>
              <pre className="code">{selectedSubmission.codeExcerpt}</pre>
            </details>
          )}

          {reviewError && (
            <div role="alert" className="error">
              {reviewError}
            </div>
          )}
          {loadingReviews && <p role="status">Loading reviews…</p>}

          <div className="cards">
            {reviews.map((rev) => (
              <article key={rev._id}>
                <span className={`tag ${rev.status === "approved" ? "approved" : ""}`}>
                  {rev.status === "approved" ? "Approved & Released" : "AI Draft (Unapproved)"}
                </span>
                <p>
                  <small>{new Date(rev.createdAt).toLocaleString()}</small>
                </p>

                {rev.status === "approved" ? (
                  <>
                    <p>
                      <strong>Instructor-Approved Final Feedback:</strong>
                    </p>
                    <p className="notes">{rev.finalFeedback}</p>
                    <details>
                      <summary>Original AI draft</summary>
                      <p className="notes">{rev.draftFeedback}</p>
                    </details>
                  </>
                ) : (
                  <>
                    <label>
                      Edit Feedback Before Approval
                      <textarea
                        rows={8}
                        value={editableFeedback[rev._id] ?? rev.draftFeedback}
                        onChange={(e) =>
                          setEditableFeedback((prev) => ({
                            ...prev,
                            [rev._id]: e.target.value
                          }))
                        }
                      />
                    </label>
                    <div className="actions">
                      <button
                        type="button"
                        disabled={
                          approvingId === rev._id ||
                          !(editableFeedback[rev._id] ?? "").trim()
                        }
                        onClick={() => handleApprove(rev._id)}
                      >
                        {approvingId === rev._id
                          ? "Approving…"
                          : "Approve & Release Feedback"}
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>

          {!loadingReviews && reviews.length === 0 && (
            <p>No reviews yet. Click "Generate AI Draft Review" to create an unapproved draft.</p>
          )}
        </section>
      )}
    </>
  );
}
