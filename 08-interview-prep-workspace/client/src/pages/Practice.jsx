import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Practice({
  profiles,
  selectedProfileId,
  onSelectProfile,
  onReviewSaved
}) {
  const [questionCount, setQuestionCount] = useState(5);
  const [rubricType, setRubricType] = useState("conceptual");
  const [practiceSets, setPracticeSets] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [latestReview, setLatestReview] = useState(null);

  useEffect(() => {
    setGenError("");
    setReviewError("");
    setLatestReview(null);
    if (!selectedProfileId) {
      setPracticeSets([]);
      return;
    }
    api(`/profiles/${selectedProfileId}/practice-sets`)
      .then(setPracticeSets)
      .catch(() => setPracticeSets([]));
  }, [selectedProfileId]);

  async function handleGenerate(e) {
    e.preventDefault();
    if (!selectedProfileId || generating) return;
    setGenerating(true);
    setGenError("");
    try {
      const created = await api("/practice/generate", "POST", {
        profileId: selectedProfileId,
        questionCount: Number(questionCount),
        rubricType
      });
      setPracticeSets((prev) => [created, ...prev]);
    } catch (err) {
      setGenError(err.message || "Failed to generate practice questions.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    if (!selectedProfileId || reviewing) return;
    setReviewing(true);
    setReviewError("");
    try {
      const saved = await api("/practice/review", "POST", {
        profileId: selectedProfileId,
        question: question.trim(),
        answer: answer.trim(),
        rubricType
      });
      setLatestReview(saved);
      setAnswer("");
      if (onReviewSaved) {
        onReviewSaved();
      }
    } catch (err) {
      setReviewError(err.message || "Failed to evaluate answer.");
    } finally {
      setReviewing(false);
    }
  }

  return (
    <>
      <h1>Practice &amp; Answer Evaluation</h1>

      <section className="panel">
        <h2>1. Generate Practice Questions</h2>
        <div className="formgrid">
          <label>
            Interview Profile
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
          <label>
            Question Count (1–10)
            <input
              type="number"
              min={1}
              max={10}
              value={questionCount}
              onChange={(e) => setQuestionCount(e.target.value)}
            />
          </label>
          <label>
            Interview Rubric
            <select
              value={rubricType}
              onChange={(e) => setRubricType(e.target.value)}
            >
              <option value="conceptual">Conceptual Interview</option>
              <option value="coding">Coding Interview</option>
            </select>
          </label>
        </div>

        {genError && (
          <div role="alert" className="error">
            {genError}
          </div>
        )}

        <div className="actions">
          <button
            type="button"
            disabled={!selectedProfileId || generating}
            onClick={handleGenerate}
          >
            {generating ? "Generating Questions…" : "Generate Question Set"}
          </button>
        </div>
      </section>

      {practiceSets.length > 0 && (
        <section className="panel">
          <h2>Generated Question Sets</h2>
          <div className="cards">
            {practiceSets.map((set) => (
              <article key={set._id}>
                <span className="tag">
                  {set.rubricType} · {set.questionCount} questions
                </span>
                <p className="notes">{set.questionsText}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <h2>2. Submit an Answer for Evaluation</h2>
        {reviewError && (
          <div role="alert" className="error">
            {reviewError}
          </div>
        )}
        <form onSubmit={handleReview}>
          <label>
            Question
            <input
              required
              placeholder="e.g. Explain closures in JavaScript"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>
          <label>
            Your Answer
            <textarea
              required
              rows={6}
              placeholder="Write your interview answer here..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </label>
          <div className="actions">
            <button
              type="submit"
              disabled={!selectedProfileId || reviewing || !question.trim() || !answer.trim()}
            >
              {reviewing ? "Evaluating…" : "Evaluate & Save Feedback"}
            </button>
          </div>
        </form>
      </section>

      {latestReview && (
        <section className="panel" aria-live="polite">
          <span className="tag">Saved Evaluation ({latestReview.rubricType})</span>
          <h2>{latestReview.question}</h2>
          <p className="notes">{latestReview.feedback}</p>
        </section>
      )}
    </>
  );
}
