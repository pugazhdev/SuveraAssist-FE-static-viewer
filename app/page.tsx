"use client";

import {
  AlertCircle,
  CheckCheck,
  Clock,
  FileText,
  Headphones,
  ListChecks,
  Loader2,
  Pause,
  Play,
  Scale,
  Users,
  Waypoints,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { audioSrcForDriveFileId, fetchPublicDriveJson } from "@/lib/drive";
import { formatDateTimeIST, formatLongDateIST, formatTimeIST } from "@/lib/format-time";
import type { AudioSegmentMeta, ShareBundle, TranscriptChunk } from "@/lib/types";


export default function SharedMeetingPage() {
  const [bundle, setBundle] = useState<ShareBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("m");
    if (!id) {
      setError("This page needs a share link. Add ?m=<id> to the URL.");
      setLoading(false);
      return;
    }
    fetchPublicDriveJson<ShareBundle>(id)
      .then(setBundle)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;

  if (error || !bundle) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="card flex flex-col items-center gap-3 px-8 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-6 w-6 text-red-500" />
          </div>
          <p className="font-semibold">Unable to load this meeting</p>
          <p className="text-sm text-[var(--muted)]">
            {error ?? "Please try again later."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <div className="mb-8 flex items-center justify-between">
        <span className="text-sm font-semibold tracking-wide text-[var(--accent)]">
          Suvera<span className="ml-1 text-[var(--muted)] font-normal">Assist</span>
        </span>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)]">
          Shared meeting
        </span>
      </div>

      <article className="card divide-y divide-[var(--line)] overflow-hidden">
        {/* ── Title & meta ── */}
        <div className="p-6 md:p-8">
          <h1 className="text-2xl font-bold leading-tight">{bundle.title}</h1>
          {bundle.created_at && (
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[var(--muted)]">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {formatLongDateIST(bundle.created_at)}
              </span>
            </div>
          )}
        </div>

        {/* ── Audio playback ── */}
        {bundle.audio_segments?.length > 0 && (
          <div className="p-6 md:p-8">
            <SectionHeading icon={<Headphones className="h-4 w-4 text-[var(--accent)]" />}>
              Recording
            </SectionHeading>
            <SharedAudioPlayer segments={bundle.audio_segments} />
          </div>
        )}

        {/* ── Calendar event ── */}
        {bundle.calendar_event && (
          <div className="p-6 md:p-8">
            <SectionHeading>Event Details</SectionHeading>
            <p className="font-medium">{bundle.calendar_event.title}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {formatDateTimeIST(bundle.calendar_event.start_time)}
              {bundle.calendar_event.end_time && (
                <> – {formatTimeIST(bundle.calendar_event.end_time)}</>
              )}
            </p>
            {bundle.calendar_event.participants?.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-[var(--muted)]">
                  <Users className="h-4 w-4" />
                  Attendees ({bundle.calendar_event.participants.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {bundle.calendar_event.participants.filter(Boolean).map((email) => (
                    <span
                      key={email}
                      className="rounded-full border border-[var(--line)] bg-white/60 px-3 py-1 text-xs"
                    >
                      {email}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Summary ── */}
        {bundle.summary && (
          <div className="p-6 md:p-8">
            <SectionHeading icon={<FileText className="h-4 w-4 text-[var(--accent)]" />}>
              Summary
            </SectionHeading>
            <p className="text-base leading-8">{bundle.summary}</p>
          </div>
        )}

        {/* ── Action items ── */}
        {bundle.action_items?.length > 0 && (
          <div className="p-6 md:p-8">
            <SectionHeading icon={<ListChecks className="h-4 w-4 text-[var(--accent)]" />}>
              Action Items
            </SectionHeading>
            <div className="space-y-3">
              {bundle.action_items.map((item, i) => (
                <div
                  key={`${item.text}-${i}`}
                  className="flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] bg-white/75 px-4 py-3 text-left"
                >
                  <span
                    className={
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border " +
                      (item.completed
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--line)] bg-transparent text-transparent")
                    }
                  >
                    <CheckCheck className="h-4 w-4" />
                  </span>
                  <span
                    className={
                      "flex-1 text-sm " +
                      (item.completed ? "text-[var(--muted)] line-through" : "")
                    }
                  >
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Decisions ── */}
        {bundle.decisions?.length > 0 && (
          <div className="p-6 md:p-8">
            <SectionHeading icon={<Scale className="h-4 w-4 text-[var(--warning)]" />}>
              Decisions
            </SectionHeading>
            <ul className="space-y-3">
              {bundle.decisions.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm leading-7">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--warning)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Next steps ── */}
        {bundle.next_steps?.length > 0 && (
          <div className="p-6 md:p-8">
            <SectionHeading icon={<Waypoints className="h-4 w-4 text-[var(--accent)]" />}>
              Next Steps
            </SectionHeading>
            <ul className="space-y-3">
              {bundle.next_steps.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm leading-7">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Transcript ── */}
        {bundle.chunks?.length > 0 && (
          <div className="p-6 md:p-8">
            <SectionHeading>Transcript</SectionHeading>
            <div className="space-y-4">
              {bundle.chunks.map((chunk) => (
                <ChunkBlock key={chunk.index} chunk={chunk} />
              ))}
            </div>
          </div>
        )}
      </article>

      <footer className="mt-8 text-center text-xs text-[var(--muted)]">
        Shared via <span className="font-medium text-[var(--accent)]">SuveraAssist</span>
      </footer>
    </main>
  );
}


// ── Shared audio player ─────────────────────────────────────────────────────
// Streams each segment directly from the user's Drive via the API key. No auth
// needed because the segment files are marked anyone:reader.

function SharedAudioPlayer({ segments }: { segments: AudioSegmentMeta[] }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [segmentDuration, setSegmentDuration] = useState(0);

  const elapsedTotal =
    segments.slice(0, currentIndex).reduce((acc, s) => acc + s.duration_sec, 0) + currentTime;
  const totalDuration = segments.reduce((acc, s) => acc + s.duration_sec, 0);

  function handleTogglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }

  function handleEnded() {
    if (currentIndex + 1 < segments.length) {
      setCurrentIndex(currentIndex + 1);
      setCurrentTime(0);
      requestAnimationFrame(() => audioRef.current?.play().catch(() => {}));
    } else {
      setIsPlaying(false);
    }
  }

  function handleScrub(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const t = Number(e.target.value);
    audio.currentTime = t;
    setCurrentTime(t);
  }

  const currentSrc = segments[currentIndex]
    ? audioSrcForDriveFileId(segments[currentIndex].drive_file_id)
    : undefined;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/60 p-4">
      <audio
        ref={audioRef}
        src={currentSrc}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setSegmentDuration(e.currentTarget.duration || 0)}
        preload="metadata"
      />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-sm transition hover:opacity-90"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
        </button>

        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={segmentDuration || segments[currentIndex]?.duration_sec || 0}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            className="w-full accent-[var(--accent)]"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-[var(--muted)]">
            <span className="tabular-nums">{formatHMS(elapsedTotal)}</span>
            <span>Segment {currentIndex + 1} of {segments.length}</span>
            <span className="tabular-nums">{formatHMS(totalDuration)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}


// ── Transcript chunk with toggle ────────────────────────────────────────────

function ChunkBlock({ chunk }: { chunk: TranscriptChunk }) {
  const [view, setView] = useState<"roman" | "original">("roman");

  const startMin = Math.floor(chunk.start_sec / 60);
  const startSec = chunk.start_sec % 60;
  const endMin = Math.floor(chunk.end_sec / 60);
  const endSec = chunk.end_sec % 60;
  const timeLabel =
    chunk.end_sec > chunk.start_sec
      ? `${startMin}:${String(startSec).padStart(2, "0")} – ${endMin}:${String(endSec).padStart(2, "0")}`
      : null;
  const label = timeLabel ? `Segment ${chunk.index + 1} · ${timeLabel}` : `Segment ${chunk.index + 1}`;
  const displayText = view === "roman" ? chunk.transliterated : chunk.original;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/50">
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--muted)]">
          {label}
        </span>
        <div className="flex items-center gap-0.5 rounded-full border border-[var(--line)] p-0.5">
          <button
            type="button"
            className={
              "rounded-full px-2.5 py-0.5 text-xs font-medium transition " +
              (view === "roman"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--muted)] hover:text-[var(--foreground)]")
            }
            onClick={() => setView("roman")}
          >
            Transliteration
          </button>
          <button
            type="button"
            className={
              "rounded-full px-2.5 py-0.5 text-xs font-medium transition " +
              (view === "original"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--muted)] hover:text-[var(--foreground)]")
            }
            onClick={() => setView("original")}
          >
            Original
          </button>
        </div>
      </div>
      <div className="border-t border-[var(--line)] px-4 py-3 text-sm leading-7 whitespace-pre-wrap">
        {displayText || <span className="italic text-[var(--muted)]">No speech detected.</span>}
      </div>
    </div>
  );
}


// ── Misc ────────────────────────────────────────────────────────────────────

function SectionHeading({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {icon}
      <h2 className="text-base font-semibold">{children}</h2>
    </div>
  );
}

function formatHMS(total: number): string {
  const t = Math.max(0, Math.floor(total));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function LoadingState() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <div className="card flex flex-col items-center gap-3 px-8 py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
        <p className="text-sm text-[var(--muted)]">Loading shared meeting…</p>
      </div>
    </main>
  );
}

