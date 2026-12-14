import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";
import Rubrics from "./pages/Rubrics.jsx";
import Submissions from "./pages/Submissions.jsx";

export default function App() {
  const [page, setPage] = useState("Submissions");
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [error, setError] = useState("");

  async function loadAll() {
    const [r, s] = await Promise.all([api("/rubrics"), api("/submissions")]);
    setRubrics(r);
    setSubmissions(s);
  }

  useEffect(() => {
    loadAll().catch((err) => setError(err.message || "Failed to load dashboard data."));
  }, []);

  async function handleCreateRubric(payload) {
    const created = await api("/rubrics", "POST", payload);
    setRubrics((prev) => [created, ...prev]);
    return created;
  }

  async function handleCreateSubmission(payload) {
    const created = await api("/submissions", "POST", payload);
    setSubmissions((prev) => [created, ...prev]);
    return created;
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          ReviewPilot <span>AI</span>
        </div>
        <small>INSTRUCTOR DASHBOARD</small>
        <nav>
          {["Submissions", "Rubrics"].map((item) => (
            <button
              key={item}
              className={page === item ? "active" : ""}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <footer>Week 2 · Assignment 03</footer>
      </aside>
      <main>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        {page === "Submissions" && (
          <Submissions
            rubrics={rubrics}
            submissions={submissions}
            onCreateSubmission={handleCreateSubmission}
            onSubmissionUpdated={loadAll}
          />
        )}
        {page === "Rubrics" && (
          <Rubrics rubrics={rubrics} onCreateRubric={handleCreateRubric} />
        )}
      </main>
    </div>
  );
}
