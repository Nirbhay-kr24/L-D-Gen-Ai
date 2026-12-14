import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Plans({ goals, plans, run }) {
  const [goalId, setGoal] = useState(""),
    [title, setTitle] = useState(""),
    [notes, setNotes] = useState(""),
    [tasks, setTasks] = useState(""),
    [editing, setEditing] = useState(null),
    [preview, setPreview] = useState(null),
    [previewDraft, setPreviewDraft] = useState(""),
    [previewLoading, setPreviewLoading] = useState(false),
    [previewError, setPreviewError] = useState("");

  const selectedGoal = goals.find((g) => g._id === goalId);

  // Reset stale previews whenever the selected goal changes or is updated.
  useEffect(() => {
    setPreview(null);
    setPreviewDraft("");
    setPreviewError("");
  }, [goalId, selectedGoal?.updatedAt]);

  function reset() {
    setEditing(null);
    setTitle("");
    setNotes("");
    setTasks("");
  }

  async function requestPreview() {
    if (!goalId || previewLoading) return;
    setPreviewLoading(true);
    setPreviewError("");
    try {
      const data = await api("/plans/preview", "POST", { goalId });
      setPreview(data);
      setPreviewDraft(data.generatedPlan || "");
    } catch (err) {
      setPreviewError(err.message || "Failed to generate preview");
    } finally {
      setPreviewLoading(false);
    }
  }

  async function confirmPreview() {
    if (!preview || previewLoading) return;
    setPreviewError("");
    const ok = await run("/plans/confirm", "POST", {
      goalId: preview.goalId,
      goalVersion: preview.goalVersion,
      previewId: preview.previewId,
      generatedPlan: previewDraft
    });
    if (ok) {
      setPreview(null);
      setPreviewDraft("");
    }
  }
  async function submit(e) {
    e.preventDefault();
    const lines = tasks
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
    const prior = plans.find((p) => p._id === editing);
    const body = {
      title,
      generatedPlan: notes,
      tasks: lines.map((title) => {
        const old = prior?.tasks.find((t) => t.title === title);
        return old || { title };
      }),
    };
    if (!editing) body.goalId = goalId;
    if (
      await run(
        editing ? "/plans/" + editing : "/plans",
        editing ? "PATCH" : "POST",
        body,
      )
    )
      reset();
  }
  return (
    <>
      <h1>Study plans</h1>
      <section className="panel">
        <h2>{editing ? "Edit plan" : "Create a manual plan"}</h2>
        <form onSubmit={submit}>
          <label>
            Study goal
            <select
              required
              disabled={!!editing}
              value={goalId}
              onChange={(e) => setGoal(e.target.value)}
            >
              <option value="">Select a goal</option>
              {goals.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.subject}
                </option>
              ))}
            </select>
          </label>
          <label>
            Plan title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Study notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <label>
            Tasks (one per line)
            <textarea
              value={tasks}
              onChange={(e) => setTasks(e.target.value)}
            />
          </label>
          <div className="actions">
            <button>{editing ? "Save changes" : "Save plan"}</button>
            {editing ? (
              <button type="button" className="secondary" onClick={reset}>
                Cancel
              </button>
            ) : (
               <button
                type="button"
                className="secondary"
                disabled={!goalId || previewLoading}
                onClick={requestPreview}
              >
                {previewLoading ? "Generating preview…" : "✨ Preview AI Plan"}
              </button>
            )}
          </div>
        </form>
      </section>
      {previewError && (
        <div role="alert" className="error">
          {previewError}
        </div>
      )}
      {preview && (
        <section className="panel" aria-live="polite">
          <span className="tag">AI Preview · Not saved yet</span>
          <h2>
            Preview: {selectedGoal?.subject || "Study Plan"} ({preview.days}{" "}
            {preview.days === 1 ? "day" : "days"}, {preview.availableHours} hrs)
          </h2>
          <p>
            Review or edit this draft below, then confirm to save it to your study
            plans. Regenerating will not save a plan.
          </p>
          <label>
            Editable study plan draft
            <textarea
              rows={10}
              value={previewDraft}
              onChange={(e) => setPreviewDraft(e.target.value)}
            />
          </label>
          <div className="actions">
            <button
              type="button"
              disabled={!previewDraft.trim() || previewLoading}
              onClick={confirmPreview}
            >
              Confirm &amp; Save Plan
            </button>
            <button
              type="button"
              className="secondary"
              disabled={previewLoading}
              onClick={requestPreview}
            >
              {previewLoading ? "Regenerating…" : "Regenerate Preview"}
            </button>
            <button
              type="button"
              className="secondary"
              disabled={previewLoading}
              onClick={() => {
                setPreview(null);
                setPreviewDraft("");
                setPreviewError("");
              }}
            >
              Discard
            </button>
          </div>
        </section>
      )}
      <div className="cards">
        {plans.map((p) => {
          const total = p.tasks.length,
            done = p.tasks.filter((t) => t.completed).length;
          return (
            <article key={p._id}>
              <span className="tag">{p.goalId?.subject || "Study plan"}</span>
              <h2>{p.title}</h2>
              <p className="notes">{p.generatedPlan}</p>
              <progress max={total || 1} value={done} />
              <small>
                {done} / {total} tasks completed
              </small>
              {p.tasks.map((t) => (
                <label className="task" key={t._id}>
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() =>
                      run("/plans/" + p._id, "PATCH", {
                        tasks: p.tasks.map((x) =>
                          x._id === t._id
                            ? { ...x, completed: !x.completed }
                            : x,
                        ),
                      })
                    }
                  />
                  <span>{t.title}</span>
                </label>
              ))}
              <div className="actions">
                <button
                  className="secondary"
                  onClick={() => {
                    setEditing(p._id);
                    setGoal(p.goalId?._id || "");
                    setTitle(p.title);
                    setNotes(p.generatedPlan);
                    setTasks(p.tasks.map((t) => t.title).join("\n"));
                  }}
                >
                  Edit
                </button>
                <button
                  className="danger"
                  onClick={() => {
                    if (confirm("Delete this plan?"))
                      run("/plans/" + p._id, "DELETE");
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!plans.length && <p>No saved plans yet.</p>}
    </>
  );
}
