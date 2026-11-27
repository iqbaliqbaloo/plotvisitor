"use client";

import { useEffect, useState } from "react";
import { Link2, CheckCircle2, AlertCircle } from "lucide-react";

export function MediaFileThumbnail({ file }: { file: File }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const timer = window.setTimeout(() => setUrl(objectUrl), 0);

    return () => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  return (
    <div
      role="img"
      aria-label={file.name}
      className="h-full w-full bg-slate-100 bg-cover bg-center"
      style={url ? { backgroundImage: `url("${url}")` } : undefined}
    />
  );
}

function validVideoLink(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;

    const host = url.hostname.toLowerCase();

    if (
      host === "youtube.com" ||
      host === "www.youtube.com" ||
      host === "m.youtube.com"
    ) {
      return Boolean(
        url.searchParams.get("v") ||
        url.pathname.startsWith("/shorts/") ||
        url.pathname.startsWith("/embed/")
      );
    }

    if (host === "youtu.be" || host === "www.youtu.be") {
      return url.pathname.length > 1;
    }

    if (
      host === "vimeo.com" ||
      host === "www.vimeo.com" ||
      host === "player.vimeo.com"
    ) {
      return url.pathname.length > 1;
    }

    return false;
  } catch {
    return false;
  }
}

export function VideoLinkField({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const hasValue = value.trim().length > 0;
  const valid = hasValue && validVideoLink(value.trim());

  return (
    <div className="space-y-3 rounded-xl border border-[#E3E9F1] bg-slate-50/60 p-4">
      <div className="flex items-center gap-2">
        <Link2 size={18} className="text-[#B58A2A]" />

        <div>
          <h4 className="text-sm font-semibold text-[#102B4D]">
            Add a Video Link
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            YouTube or Vimeo — optional
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="url"
          aria-label="Property video link"
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="h-12 min-w-0 flex-1 rounded-xl border border-[#DCE3ED] bg-white px-4 text-sm text-[#102B4D] outline-none transition focus:border-[#B58A2A] focus:ring-2 focus:ring-[#B58A2A]/15"
        />

        {hasValue && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-xl border border-[#DCE3ED] bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Clear Link
          </button>
        )}
      </div>

      {hasValue && (
        <div
          role="status"
          className={`flex items-center gap-2 text-xs ${
            valid ? "text-emerald-700" : "text-amber-700"
          }`}
        >
          {valid
            ? <CheckCircle2 size={15} />
            : <AlertCircle size={15} />
          }

          {valid
            ? "Supported video link format."
            : "Enter a valid HTTPS YouTube or Vimeo video URL."}
        </div>
      )}

      <p className="text-xs leading-relaxed text-slate-500">
        Use a public property video. A valid link format does not
        guarantee that the video is accessible or embeddable.
      </p>
    </div>
  );
}
