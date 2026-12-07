"use client";

import { useState } from "react";
import {
  CalendarClock,
  Camera,
  FileUp,
  Film,
  Info,
  MapPin,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import * as exifr from "exifr";

type MediaKind = "image" | "video";

type MediaMetadata = {
  kind: MediaKind;
  fingerprint: string;
  capturedAt?: string;
  camera?: string;
  latitude?: number;
  longitude?: number;
  width?: number;
  height?: number;
  duration?: number;
};

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|avif|tiff?)$/i;
const VIDEO_EXTENSIONS = /\.(mp4|mov|m4v|webm|ogv)$/i;

function isMediaKind(file: File): MediaKind | null {
  if (file.type.startsWith("image/") || IMAGE_EXTENSIONS.test(file.name)) return "image";
  if (file.type.startsWith("video/") || VIDEO_EXTENSIONS.test(file.name)) return "video";
  return null;
}

function numericValue(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (Array.isArray(value) && value.length > 0) {
    const parts = value.map((part) => {
      if (typeof part === "number") return part;
      if (typeof part === "object" && part !== null && "numerator" in part && "denominator" in part) {
        const fraction = part as { numerator: number; denominator: number };
        return fraction.denominator ? fraction.numerator / fraction.denominator : NaN;
      }
      return NaN;
    });
    if (parts.every(Number.isFinite)) {
      return (parts[0] ?? 0) + (parts[1] ?? 0) / 60 + (parts[2] ?? 0) / 3600;
    }
  }
  return undefined;
}

function gpsCoordinate(value: unknown, reference: unknown): number | undefined {
  const coordinate = numericValue(value);
  if (coordinate === undefined) return undefined;
  return reference === "S" || reference === "W" ? -coordinate : coordinate;
}

function textValue(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  return undefined;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDuration(seconds: number | undefined): string | undefined {
  if (seconds === undefined || !Number.isFinite(seconds)) return undefined;
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

async function sha256Fingerprint(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function readVideoMetadata(file: File, fingerprint: string): Promise<MediaMetadata> {
  const source = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => resolve({
        kind: "video",
        fingerprint,
        width: video.videoWidth || undefined,
        height: video.videoHeight || undefined,
        duration: Number.isFinite(video.duration) ? video.duration : undefined,
      });
      video.onerror = () => reject(new Error("Your browser could not read this video's technical metadata."));
      video.src = source;
      video.load();
    });
  } finally {
    URL.revokeObjectURL(source);
  }
}

async function readImageMetadata(file: File, fingerprint: string): Promise<MediaMetadata> {
  const tags: Record<string, unknown> = await exifr.parse(file, {
    exif: true,
    tiff: true,
    gps: true,
    xmp: true,
    translateValues: true,
    reviveValues: true,
    sanitize: true,
  }) ?? {};
  const make = textValue(tags.Make);
  const model = textValue(tags.Model);
  const camera = [make, model].filter(Boolean).join(" ");

  return {
    kind: "image",
    fingerprint,
    capturedAt: textValue(tags.DateTimeOriginal)
      ?? textValue(tags.CreateDate)
      ?? textValue(tags.DateTimeDigitized),
    camera: camera || undefined,
    latitude: gpsCoordinate(tags.GPSLatitude, tags.GPSLatitudeRef),
    longitude: gpsCoordinate(tags.GPSLongitude, tags.GPSLongitudeRef),
    width: numericValue(tags.ExifImageWidth) ?? numericValue(tags.ImageWidth),
    height: numericValue(tags.ExifImageHeight) ?? numericValue(tags.ImageHeight),
  };
}

function MetadataRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarClock;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex gap-3 border-b border-slate-100 py-4 last:border-0">
      <Icon aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-cyan-700" />
      <div className="min-w-0">
        <dt className="text-sm font-semibold text-slate-700">{label}</dt>
        <dd className="mt-1 break-words text-sm text-slate-600">{value ?? "Not found in the available metadata"}</dd>
      </div>
    </div>
  );
}

export default function ProvenancePage() {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<MediaMetadata | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  function clearResults() {
    setMetadata(null);
    setError(null);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    clearResults();
    if (!selected) {
      setFile(null);
      return;
    }
    if (!isMediaKind(selected)) {
      setFile(null);
      setError("Choose a supported image or video file.");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("Choose a file smaller than 100 MB.");
      event.target.value = "";
      return;
    }
    setFile(selected);
  }

  async function analyzeFile() {
    if (!file) return;
    const kind = isMediaKind(file);
    if (!kind) {
      setError("Choose a supported image or video file.");
      return;
    }

    setIsAnalyzing(true);
    clearResults();
    try {
      const fingerprint = await sha256Fingerprint(file);
      setMetadata(kind === "image" ? await readImageMetadata(file, fingerprint) : await readVideoMetadata(file, fingerprint));
    } catch {
      setError("We couldn't read metadata from this file. It may use an unsupported format or contain damaged metadata.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function reset() {
    setFile(null);
    clearResults();
    setIsAnalyzing(false);
    const input = document.getElementById("media-file") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  const dimensions = metadata?.width && metadata.height
    ? `${metadata.width} × ${metadata.height} pixels`
    : undefined;
  const duration = formatDuration(metadata?.duration);
  const location = metadata?.latitude !== undefined && metadata.longitude !== undefined
    ? `${metadata.latitude.toFixed(6)}, ${metadata.longitude.toFixed(6)}`
    : undefined;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm font-semibold text-cyan-700">Private, on-device inspection</p>
      <h1 className="mt-1 text-2xl font-bold text-[#07111f]">Media provenance</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        Check metadata embedded in a photo or the technical details available for a video.
        This can offer clues, but it cannot prove when, where, or how a file was created.
      </p>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <label htmlFor="media-file" className="flex cursor-pointer flex-col items-center rounded-md border border-dashed border-slate-300 px-5 py-8 text-center hover:border-cyan-700">
          <FileUp aria-hidden="true" size={24} className="text-cyan-700" />
          <span className="mt-3 text-sm font-bold text-[#07111f]">{file?.name ?? "Choose a photo or video"}</span>
          <span className="mt-1 text-xs text-slate-500">Images and videos up to 100 MB · Nothing is uploaded or saved</span>
          <input
            id="media-file"
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            disabled={isAnalyzing}
            className="sr-only"
          />
        </label>

        {error && <p role="alert" className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!file || isAnalyzing}
            onClick={analyzeFile}
            className="h-10 rounded-md bg-[#07111f] px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAnalyzing ? "Reading metadata…" : "Inspect file"}
          </button>
          {(file || metadata) && (
            <button type="button" onClick={reset} disabled={isAnalyzing} className="flex h-10 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
              <RotateCcw aria-hidden="true" size={15} />
              Clear
            </button>
          )}
        </div>
      </section>

      {metadata && file && (
        <section aria-live="polite" className="mt-6 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            {metadata.kind === "image"
              ? <Camera aria-hidden="true" size={20} className="mt-0.5 text-cyan-700" />
              : <Film aria-hidden="true" size={20} className="mt-0.5 text-cyan-700" />}
            <div>
              <h2 className="font-bold text-[#07111f]">Metadata found</h2>
              <p className="mt-1 break-all text-sm text-slate-600">{file.name} · {formatBytes(file.size)}</p>
            </div>
          </div>

          <dl className="mt-4">
            <MetadataRow icon={ShieldCheck} label="Exact SHA-256 fingerprint" value={metadata.fingerprint} />
            <MetadataRow icon={CalendarClock} label="Recorded date and time" value={metadata.kind === "image" ? metadata.capturedAt : undefined} />
            <MetadataRow icon={MapPin} label="GPS coordinates" value={metadata.kind === "image" ? location : undefined} />
            <MetadataRow icon={Camera} label="Camera make and model" value={metadata.kind === "image" ? metadata.camera : undefined} />
            <MetadataRow icon={Film} label={metadata.kind === "video" ? "Video duration" : "Image dimensions"} value={metadata.kind === "video" ? duration : dimensions} />
            {metadata.kind === "video" && (
              <MetadataRow icon={Film} label="Video dimensions" value={dimensions} />
            )}
          </dl>

          {metadata.kind === "image" && metadata.capturedAt && (
            <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm leading-5 text-amber-900">
              The recorded time comes from the file and may be incorrect or edited. EXIF times often don&apos;t include a time zone.
            </p>
          )}
          <p className="mt-4 flex gap-2 rounded-md bg-slate-50 p-3 text-sm leading-5 text-slate-600">
            <Info aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
            {metadata.kind === "video"
              ? "This browser can read video duration and dimensions here. It does not inspect embedded recording date, GPS, or camera details."
              : "Metadata may be missing, stripped, or changed. GPS identifies coordinates only; this tool does not look up a place or verify the source."}
          </p>
        </section>
      )}

      <p className="mt-5 flex gap-2 text-xs leading-5 text-slate-500">
        <ShieldCheck aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
        Processing happens in your browser. The file and any precise location metadata are not sent to CleanTrace or a third-party API.
      </p>
    </div>
  );
}
