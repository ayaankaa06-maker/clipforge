
"use client";

import { useState } from "react";
import {
  Scissors,
  Sparkles,
  Youtube,
  Captions,
  Smartphone,
  Download,
  Play,
  Clock,
  WandSparkles,
  Video,
  Settings2,
  Plus,
  Trash2,
  Zap,
  ArrowRight,
} from "lucide-react";

type Clip = {
  id: number;
  title: string;
  start: string;
  end: string;
  caption: string;
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [videoId, setVideoId] = useState("");
  const [clips, setClips] = useState<Clip[]>([]);
  const [status, setStatus] = useState("");
  const [aspect, setAspect] = useState("9:16");
  const [captions, setCaptions] = useState(true);

  function getVideoId(input: string) {
    try {
      const parsed = new URL(input);
      if (parsed.hostname.includes("youtu.be")) {
        return parsed.pathname.slice(1);
      }
      if (parsed.searchParams.get("v")) {
        return parsed.searchParams.get("v");
      }
      const match = parsed.pathname.match(/\/(shorts|embed|live)\/([^/?]+)/);
      return match?.[2] || "";
    } catch {
      return "";
    }
  }

  function loadVideo() {
    const id = getVideoId(url.trim());
    if (!id) {
      setStatus("Please enter a valid YouTube URL.");
      return;
    }
    setVideoId(id);
    setClips([]);
    setStatus("Video loaded. Add moments to your clip list.");
  }

  function addClip() {
    const clip: Clip = {
      id: Date.now(),
      title: `Highlight ${clips.length + 1}`,
      start: "00:00",
      end: "00:30",
      caption: "",
    };
    setClips((current) => [...current, clip]);
  }

  function updateClip(id: number, field: keyof Clip, value: string) {
    setClips((current) =>
      current.map((clip) =>
        clip.id === id ? { ...clip, [field]: value } : clip
      )
    );
  }

  function removeClip(id: number) {
    setClips((current) => current.filter((clip) => clip.id !== id));
  }

  function downloadProject() {
    const data = JSON.stringify(
      { source: url, aspect, captions, clips },
      null,
      2
    );
    const blob = new Blob([data], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "clipforge-project.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#08090d]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-2">
              <Scissors size={22} />
            </div>
            <span className="text-xl font-black tracking-tight">
              CLIP<span className="text-violet-400">FORGE</span>
            </span>
            <span className="hidden rounded-full border border-violet-400/30 px-3 py-1 text-xs text-violet-300 sm:block">
              PERSONAL STUDIO
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Workspace ready
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 pb-20 pt-12">
        <div className="mb-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            <Sparkles size={15} />
            YOUR AI VIDEO WORKSPACE
          </div>
          <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            Turn long videos into
            <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              scroll-stopping clips.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-400">
            Bring in a video, organize your best moments, and prepare vertical
            content for your social platforms.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-[1.5fr_1fr]">
          <section className="rounded-3xl border border-white/10 bg-[#11121a] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                <Youtube size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold">Import a YouTube video</h2>
                <p className="text-sm text-gray-500">
                  Start with a video you have permission to edit.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") loadVideo();
                }}
                placeholder="Paste YouTube video URL..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#090a10] px-4 py-4 text-sm outline-none transition focus:border-violet-500"
              />
              <button
                onClick={loadVideo}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 font-bold transition hover:bg-violet-500"
              >
                Load video <ArrowRight size={17} />
              </button>
            </div>

            {status && (
              <p className="mt-4 text-sm text-violet-300">{status}</p>
            )}

            <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-black">
              {videoId ? (
                <iframe
                  className="aspect-video w-full"
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title="YouTube video player"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center gap-4 text-gray-500">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <Video size={35} />
                  </div>
                  <p className="text-sm">Your video preview will appear here</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Play size={16} />
                Source video preview
              </div>
              <button
                onClick={addClip}
                disabled={!videoId}
                className="flex items-center gap-2 rounded-xl border border-violet-400/30 px-4 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={16} /> Add a clip
              </button>
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-white/10 bg-[#11121a] p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-fuchsia-500/10 p-3 text-fuchsia-300">
                  <WandSparkles size={21} />
                </div>
                <div>
                  <h2 className="font-bold">Clip settings</h2>
                  <p className="text-sm text-gray-500">Customize your output</p>
                </div>
              </div>

              <label className="mb-3 block text-sm font-semibold text-gray-300">
                Video format
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["9:16", "16:9"].map((format) => (
                  <button
                    key={format}
                    onClick={() => setAspect(format)}
                    className={`rounded-xl border p-4 text-sm font-bold transition ${
                      aspect === format
                        ? "border-violet-500 bg-violet-500/15 text-violet-300"
                        : "border-white/10 bg-black/20 text-gray-400"
                    }`}
                  >
                    <Smartphone className="mx-auto mb-2" size={20} />
                    {format}
                  </button>
                ))}
              </div>

              <div className="my-6 border-t border-white/10" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Captions size={20} className="text-violet-300" />
                  <div>
                    <p className="text-sm font-semibold">Captions</p>
                    <p className="text-xs text-gray-500">Caption preference</p>
                  </div>
                </div>
                <button
                  onClick={() => setCaptions(!captions)}
                  className={`h-7 w-12 rounded-full p-1 transition ${
                    captions ? "bg-violet-600" : "bg-gray-700"
                  }`}
                  aria-label="Toggle captions"
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white transition ${
                      captions ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </section>

            <section className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/15 to-fuchsia-600/5 p-6">
              <div className="mb-3 flex items-center gap-2 text-violet-300">
                <Zap size={19} />
                <span className="text-sm font-bold">AI STUDIO</span>
              </div>
              <h3 className="text-xl font-bold">Highlight detection</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">
                AI highlight analysis will be connected through a processing
                service in a later step. You can currently add and organize
                clip timestamps manually.
              </p>
              <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-gray-400">
                <div className="flex items-center justify-between">
                  <span>AI processing</span>
                  <span className="text-amber-300">Not connected</span>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <section className="mt-9 rounded-3xl border border-white/10 bg-[#11121a] p-6 sm:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Scissors size={20} className="text-violet-300" />
                <h2 className="text-xl font-bold">Your clip workspace</h2>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Organize the moments you want to turn into clips.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={downloadProject}
                disabled={clips.length === 0}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/5 disabled:opacity-40"
              >
                <Download size={16} /> Export project
              </button>
              <button
                onClick={addClip}
                disabled={!videoId}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold transition hover:bg-violet-500 disabled:opacity-40"
              >
                <Plus size={16} /> New clip
              </button>
            </div>
          </div>

          {clips.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 py-14 text-center">
              <Clock className="mx-auto mb-4 text-gray-600" size={30} />
              <h3 className="font-semibold text-gray-300">No clips yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Load a video and add your first clip.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {clips.map((clip) => (
                <div
                  key={clip.id}
                  className="grid gap-4 rounded-2xl border border-white/10 bg-black/20 p-5 md:grid-cols-[1fr_130px_130px_auto]"
                >
                  <div>
                    <label className="mb-2 block text-xs text-gray-500">
                      CLIP TITLE
                    </label>
                    <input
                      value={clip.title}
                      onChange={(event) =>
                        updateClip(clip.id, "title", event.target.value)
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#11121a] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                    <label className="mb-2 mt-3 block text-xs text-gray-500">
                      CAPTION NOTES
                    </label>
                    <input
                      value={clip.caption}
                      onChange={(event) =>
                        updateClip(clip.id, "caption", event.target.value)
                      }
                      placeholder="Add notes for this moment..."
                      className="w-full rounded-lg border border-white/10 bg-[#11121a] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs text-gray-500">
                      START
                    </label>
                    <input
                      value={clip.start}
                      onChange={(event) =>
                        updateClip(clip.id, "start", event.target.value)
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#11121a] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs text-gray-500">
                      END
                    </label>
                    <input
                      value={clip.end}
                      onChange={(event) =>
                        updateClip(clip.id, "end", event.target.value)
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#11121a] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <button
                    onClick={() => removeClip(clip.id)}
                    className="self-end rounded-lg border border-red-500/20 p-3 text-red-400 transition hover:bg-red-500/10"
                    aria-label="Delete clip"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-600 sm:flex-row">
          <span>CLIPFORGE · PERSONAL VIDEO STUDIO</span>
          <span>Built for your next great clip.</span>
        </footer>
      </section>
    </main>
  );
}
