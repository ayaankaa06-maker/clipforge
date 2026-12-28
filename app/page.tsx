
"use client";

import { useState } from "react";

type Clip = {
  title: string;
  startSeconds: number;
  endSeconds: number;
  reason: string;
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function getVideoId(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1);
    }
    if (parsed.searchParams.get("v")) {
      return parsed.searchParams.get("v");
    }
    return parsed.pathname.match(
      /\/(shorts|embed|live)\/([^/?]+)/
    )?.[2] || "";
  } catch {
    return "";
  }
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [clips, setClips] = useState<Clip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analyzed, setAnalyzed] = useState(false);

  const videoId = getVideoId(url);

  async function analyzeVideo() {
    setError("");
    setClips([]);
    setAnalyzed(false);

    if (!videoId) {
      setError("Enter a valid YouTube video URL.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Video analysis failed.");
      }

      setClips(data.clips);
      setAnalyzed(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateClip(index: number, field: keyof Clip, value: string) {
    setClips(current =>
      current.map((clip, i) =>
        i === index
          ? {
              ...clip,
              [field]:
                field === "startSeconds" || field === "endSeconds"
                  ? Math.max(0, Number(value) || 0)
                  : value
            }
          : clip
      )
    );
  }

  function exportProject() {
    const data = {
      source: url,
      clips,
      format: "9:16",
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "clipforge-project.json";
    link.click();
    URL.revokeObjectURL(downloadUrl);
  }

  return (
    <main className="app">
      <header className="topbar">
        <a href="/" className="brand">
          <span className="brand-icon">C</span>
          CLIP<span>FORGE</span>
        </a>
        <span className="status">
          <span className="status-dot" />
          PERSONAL STUDIO
        </span>
      </header>

      <section className="hero">
        <div className="eyebrow">AI VIDEO CLIPPING STUDIO</div>
        <h1>
          Find the moment.
          <br />
          <span>Forge the clip.</span>
        </h1>
        <p>
          Turn long-form videos into short-form content
          with AI-powered highlight discovery.
        </p>
      </section>

      <section className="workspace">
        <div className="panel import-panel">
          <div className="panel-heading">
            <div>
              <div className="section-label">01 / SOURCE</div>
              <h2>Import your video</h2>
            </div>
            <span className="youtube-icon">▶</span>
          </div>

          <div className="input-row">
            <input
              value={url}
              onChange={event => setUrl(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter") analyzeVideo();
              }}
              placeholder="Paste a YouTube URL..."
            />
            <button
              className="primary-button"
              onClick={analyzeVideo}
              disabled={loading}
            >
              {loading ? "Analyzing..." : "Analyze video →"}
            </button>
          </div>

          {error && <div className="error">{error}</div>}

          <div className="preview">
            {videoId ? (
              <iframe
                src={`https://www.youtube.com/embed/${videoId}`}
                title="Video preview"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            ) : (
              <div className="preview-empty">
                <div className="play-icon">▶</div>
                <p>Your video preview appears here</p>
              </div>
            )}
          </div>

          <p className="helper">
            Use public videos you own or have permission to process.
          </p>
        </div>

        <div className="panel ai-panel">
          <div className="section-label">02 / INTELLIGENCE</div>
          <div className="ai-icon">✦</div>
          <h2>AI Highlight Finder</h2>
          <p>
            Gemini analyzes the video and recommends
            moments that may work well as short-form clips.
          </p>

          <div className="feature-list">
            <div>✦ Context and storytelling</div>
            <div>✦ Interesting moments</div>
            <div>✦ Strong opening hooks</div>
            <div>✦ Timestamp recommendations</div>
          </div>

          <button
            className="primary-button full-button"
            onClick={analyzeVideo}
            disabled={loading || !videoId}
          >
            {loading ? "AI is analyzing..." : "✦ Find my best clips"}
          </button>

          <div className="model-label">
            POWERED BY GEMINI AI
          </div>
        </div>
      </section>

      <section className="results">
        <div className="results-heading">
          <div>
            <div className="section-label">03 / DISCOVERED MOMENTS</div>
            <h2>Your highlights</h2>
            <p>Review and adjust the AI recommendations.</p>
          </div>

          {clips.length > 0 && (
            <button className="secondary-button" onClick={exportProject}>
              Export edit plan ↓
            </button>
          )}
        </div>

        {loading && (
          <div className="empty-state">
            <div className="loader" />
            <h3>Analyzing your video</h3>
            <p>Gemini is looking for interesting moments.</p>
          </div>
        )}

        {!loading && clips.length === 0 && (
          <div className="empty-state">
            <div className="empty-symbol">✦</div>
            <h3>{analyzed ? "No highlights returned" : "No clips yet"}</h3>
            <p>
              Paste a video URL and start your AI analysis
              to discover potential highlights.
            </p>
          </div>
        )}

        {clips.map((clip, index) => (
          <article className="clip-card" key={index}>
            <div className="clip-number">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div className="clip-content">
              <input
                className="clip-title"
                value={clip.title}
                onChange={event =>
                  updateClip(index, "title", event.target.value)
                }
              />
              <p>{clip.reason}</p>

              <div className="time-controls">
                <label>
                  START
                  <input
                    type="number"
                    min="0"
                    value={clip.startSeconds}
                    onChange={event =>
                      updateClip(index, "startSeconds", event.target.value)
                    }
                  />
                  <span>{formatTime(clip.startSeconds)}</span>
                </label>

                <label>
                  END
                  <input
                    type="number"
                    min="0"
                    value={clip.endSeconds}
                    onChange={event =>
                      updateClip(index, "endSeconds", event.target.value)
                    }
                  />
                  <span>{formatTime(clip.endSeconds)}</span>
                </label>
              </div>
            </div>

            <div className="clip-duration">
              {Math.max(0, clip.endSeconds - clip.startSeconds)}s
            </div>
          </article>
        ))}
      </section>

      <section className="next-stage">
        <div>
          <div className="section-label">04 / EDITING</div>
          <h2>Next: create your finished clips</h2>
          <p>
            Video rendering, synchronized captions, and
            downloadable MP4 exports require the separate
            video-processing service.
          </p>
        </div>
        <div className="format-badge">9:16 VERTICAL</div>
      </section>

      <footer>
        CLIPFORGE © 2026 · PERSONAL VIDEO WORKSPACE
      </footer>
    </main>
  );
}
