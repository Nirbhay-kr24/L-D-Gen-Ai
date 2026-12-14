import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import Reviews from "./pages/Reviews.jsx";

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [error, setError] = useState("");
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);

  async function loadProfiles() {
    const data = await api("/profiles");
    setProfiles(data);
    if (!selectedProfileId && data.length > 0) {
      setSelectedProfileId(data[0]._id);
    }
  }

  useEffect(() => {
    loadProfiles().catch((err) => setError(err.message || "Failed to load profiles."));
  }, []);

  async function handleCreateProfile(payload) {
    const created = await api("/profiles", "POST", payload);
    setProfiles((prev) => [created, ...prev]);
    setSelectedProfileId(created._id);
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          InterviewPrep <span>AI</span>
        </div>
        <small>PLACEMENT WORKSPACE</small>
        <nav>
          {["Profiles", "Practice", "Feedback History"].map((item) => (
            <button
              key={item}
              className={page === item ? "active" : ""}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <footer>Week 2 · Assignment 02</footer>
      </aside>
      <main>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        {page === "Profiles" && (
          <Profiles
            profiles={profiles}
            selectedProfileId={selectedProfileId}
            onSelectProfile={setSelectedProfileId}
            onCreateProfile={handleCreateProfile}
          />
        )}
        {page === "Practice" && (
          <Practice
            profiles={profiles}
            selectedProfileId={selectedProfileId}
            onSelectProfile={setSelectedProfileId}
            onReviewSaved={() => setReviewRefreshKey((k) => k + 1)}
          />
        )}
        {page === "Feedback History" && (
          <Reviews
            profiles={profiles}
            selectedProfileId={selectedProfileId}
            onSelectProfile={setSelectedProfileId}
            refreshKey={reviewRefreshKey}
          />
        )}
      </main>
    </div>
  );
}
