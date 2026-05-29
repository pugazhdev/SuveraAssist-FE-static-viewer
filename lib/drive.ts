// Public Drive fetching. Uses a Google Cloud API key (safe to embed — it can
// only access files marked "anyone with link can view"). Set the key in
// .env.local or in the Cloudflare Pages dashboard as NEXT_PUBLIC_DRIVE_API_KEY.

const API_KEY =
  process.env.NEXT_PUBLIC_DRIVE_API_KEY ??
  // Placeholder so the build doesn't crash if the env var is missing in dev.
  // In production this must be set in Cloudflare Pages — otherwise every fetch 401s.
  "";

const DRIVE_FILE_BASE = "https://www.googleapis.com/drive/v3/files";

export function audioSrcForDriveFileId(fileId: string): string {
  // HTML5 <audio src> hits this URL directly; Drive returns the raw bytes
  // with the correct Content-Type because the file is public.
  return `${DRIVE_FILE_BASE}/${encodeURIComponent(fileId)}?alt=media&key=${encodeURIComponent(API_KEY)}`;
}

export async function fetchPublicDriveJson<T>(fileId: string): Promise<T> {
  const res = await fetch(audioSrcForDriveFileId(fileId), { cache: "no-store" });
  if (res.status === 404) {
    throw new Error("This shared meeting could not be found. The link may have been disabled or deleted.");
  }
  if (res.status === 403) {
    throw new Error("This shared meeting is currently disabled. Ask the owner to re-enable sharing.");
  }
  if (!res.ok) {
    throw new Error(`Failed to load shared meeting (HTTP ${res.status}).`);
  }
  return (await res.json()) as T;
}
