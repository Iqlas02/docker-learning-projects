
import { useEffect, useState } from "react";
import "./App.css";

const API = "/api";

function App() {
  const [text, setText] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadJobs() {
    try {
      const response = await fetch(`${API}/jobs`);
      if (!response.ok) throw new Error("Could not load jobs");
      setJobs(await response.json());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitJob(event) {
    event.preventDefault();

    if (!text.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Job submission failed");
      }

      setText("");
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
    const interval = setInterval(loadJobs, 3000);
    return () => clearInterval(interval);
  }, []);

  const completed = jobs.filter(j => j.status === "completed").length;
  const pending = jobs.filter(
    j => j.status === "pending" || j.status === "processing"
  ).length;
  const failed = jobs.filter(j => j.status === "failed").length;

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <p className="eyebrow">DOCKER PROJECT 02</p>
          <h1>Data Processing Platform</h1>
          <p className="subtitle">
            Submit text and let the background worker process it.
          </p>
        </div>
        <span className="live-badge">● System dashboard</span>
      </header>

      <section className="stats">
        <article className="stat-card">
          <span>Total Jobs</span>
          <strong>{jobs.length}</strong>
        </article>
        <article className="stat-card">
          <span>Completed</span>
          <strong>{completed}</strong>
        </article>
        <article className="stat-card">
          <span>Pending</span>
          <strong>{pending}</strong>
        </article>
        <article className="stat-card">
          <span>Failed</span>
          <strong>{failed}</strong>
        </article>
      </section>

      <section className="panel">
        <h2>Submit a Processing Job</h2>
        <p>Enter text below to calculate its uppercase version and statistics.</p>

        <form onSubmit={submitJob}>
          <textarea
            value={text}
            onChange={event => setText(event.target.value)}
            placeholder="Enter text to process..."
            rows="4"
          />
          <button disabled={loading || !text.trim()}>
            {loading ? "Submitting..." : "Submit Job"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Recent Jobs</h2>
          <button className="refresh" onClick={loadJobs}>Refresh</button>
        </div>

        {jobs.length === 0 ? (
          <p className="empty">No jobs yet. Submit your first job above.</p>
        ) : (
          <div className="jobs">
            {jobs.map(job => (
              <article className="job-card" key={job.id}>
                <div className="job-heading">
                  <strong>Job #{job.id}</strong>
                  <span className={`status ${job.status}`}>
                    {job.status}
                  </span>
                </div>

                <p className="input-text">{job.input_text}</p>

                {job.result && (
                  <div className="result">
                    <p><strong>Uppercase:</strong> {job.result.uppercase}</p>
                    <p><strong>Characters:</strong> {job.result.characterCount}</p>
                    <p><strong>Words:</strong> {job.result.wordCount}</p>
                  </div>
                )}

                {job.error && <p className="error">{job.error}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
