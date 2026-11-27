"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Camera, CheckCircle2,
  ImagePlus, RefreshCcw, Star, Trash2,
  UploadCloud,
} from "lucide-react";

type StoredPhoto = {
  id: string;
  blob: Blob;
  label: string;
};

type DisplayPhoto = StoredPhoto & {
  url: string;
};

type Props = {
  onPhotoCountChange: (count: number) => void;
};

const DB_NAME = "plotvisitor-short-stay-photos";
const STORE_NAME = "drafts";
const DRAFT_ID = "short-stay-v2";
const MAX_PHOTOS = 30;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ROOM_LABELS = [
  "Living Room",
  "Bedroom",
  "Kitchen",
  "Bathroom",
  "Balcony",
  "Exterior",
  "Dining Area",
  "Other",
];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readDraft(): Promise<StoredPhoto[]> {
  const database = await openDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(DRAFT_ID);

      request.onsuccess = () => {
        const value = request.result;
        resolve(Array.isArray(value) ? value : []);
      };

      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}

async function writeDraft(photos: StoredPhoto[]): Promise<void> {
  const database = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).put(photos, DRAFT_ID);

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export async function clearShortStayPhotoDraft(): Promise<void> {
  const database = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).delete(DRAFT_ID);

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

function isAllowedPhoto(file: File): boolean {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type);
}

export default function PhotoUploader({
  onPhotoCountChange,
}: Props) {
  const [photos, setPhotos] = useState<DisplayPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(true);

  const fileInput = useRef<HTMLInputElement>(null);
  const replaceIndex = useRef<number | null>(null);
  const photosRef = useRef<DisplayPhoto[]>([]);
  const createdUrls = useRef<string[]>([]);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    let active = true;

    readDraft()
      .then((stored) => {
        if (!active) return;

        const restored = stored.map((photo) => {
          const url = URL.createObjectURL(photo.blob);
          createdUrls.current.push(url);

          return { ...photo, url };
        });

        setPhotos(restored);
        onPhotoCountChange(restored.length);
      })
      .catch(() => {
        if (active) {
          setError("Could not restore saved photos from this browser.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;

      for (const url of createdUrls.current) {
        URL.revokeObjectURL(url);
      }

      createdUrls.current = [];
    };
    // Load the browser photo draft once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function commit(next: DisplayPhoto[]) {
    setPhotos(next);
    photosRef.current = next;
    onPhotoCountChange(next.length);
    setSaved(false);

    const stored: StoredPhoto[] = next.map(
      ({ id, blob, label }) => ({ id, blob, label })
    );

    const write = writeQueue.current
      .catch(() => undefined)
      .then(() => writeDraft(stored));

    writeQueue.current = write;

    try {
      await write;
      setSaved(true);
    } catch {
      setError(
        "Photo save failed. Browser storage may be full. " +
        "Please free some space or try smaller images."
      );
    }
  }

  async function handleFiles(files: FileList | File[] | null) {
    if (!files || !files.length || loading || busy) return;

    const incoming = Array.from(files);

    for (const file of incoming) {
      if (!isAllowedPhoto(file)) {
        setError("Only JPG, PNG and WebP photos are supported.");
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError("Each photo must be 10 MB or smaller.");
        return;
      }
    }

    setError("");
    setBusy(true);

    try {
      const current = photosRef.current;

      if (replaceIndex.current !== null) {
        const index = replaceIndex.current;
        const selected = incoming[0];

        if (!selected || index >= current.length) return;

        const url = URL.createObjectURL(selected);
        createdUrls.current.push(url);

        const next = [...current];

        next[index] = {
          ...next[index],
          blob: selected,
          url,
        };

        await commit(next);
      } else {
        const remaining = MAX_PHOTOS - current.length;

        if (incoming.length > remaining) {
          setError(
            `You can upload a maximum of ${MAX_PHOTOS} photos. ` +
            `Only ${remaining} spaces remain.`
          );
          return;
        }

        const added = incoming.map((file) => {
          const url = URL.createObjectURL(file);
          createdUrls.current.push(url);

          return {
            id: crypto.randomUUID(),
            blob: file,
            label: "Other",
            url,
          };
        });

        await commit([...current, ...added]);
      }
    } finally {
      replaceIndex.current = null;
      setBusy(false);

      if (fileInput.current) {
        fileInput.current.value = "";
      }
    }
  }

  function chooseFiles(index: number | null = null) {
    replaceIndex.current = index;

    if (fileInput.current) {
      fileInput.current.multiple = index === null;
      fileInput.current.click();
    }
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= photos.length) return;

    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);

    void commit(next);
  }

  function setCover(index: number) {
    move(index, 0);
  }

  function removePhoto(index: number) {
    void commit(photos.filter((_, i) => i !== index));
  }

  function setLabel(index: number, label: string) {
    void commit(
      photos.map((photo, i) =>
        i === index ? { ...photo, label } : photo
      )
    );
  }

  return (
    <section className="space-y-5">
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        aria-label="Select property photos"
        onChange={(event) => void handleFiles(event.target.files)}
      />

      <div>
        <h3 className="text-xl font-semibold text-[#102B4D]">
          Property Photos
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Upload clear photos of your real property.
          The first photo will be the main cover image
          shown in search results.
        </p>
      </div>

      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void handleFiles(event.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-[#B58A2A] bg-[#FFF9ED] px-5 py-10 text-center"
      >
        <UploadCloud
          size={42}
          className="mx-auto text-[#B58A2A]"
        />

        <p className="mt-4 font-semibold text-[#102B4D]">
          Drag and drop your property photos here
        </p>

        <p className="mt-2 text-sm text-gray-500">
          JPG, PNG or WebP · Maximum 10 MB each
        </p>

        <button
          type="button"
          disabled={loading || busy || photos.length >= MAX_PHOTOS}
          onClick={() => chooseFiles()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#102B4D] px-5 py-3 font-semibold text-white disabled:opacity-40"
        >
          <ImagePlus size={19} />
          {busy ? "Processing..." : "Add Photos"}
        </button>

        <p className="mt-4 text-xs text-gray-500">
          {photos.length} / {MAX_PHOTOS} photos
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm text-gray-600">
          {loading ? (
            "Loading photos..."
          ) : saved ? (
            <>
              <CheckCircle2 size={17} className="text-green-600" />
              Photos saved in this browser
            </>
          ) : (
            "Saving photos..."
          )}
        </span>

        <span className="text-sm font-medium text-[#102B4D]">
          {photos.length === 0
            ? "At least 1 photo required"
            : "Cover photo selected"}
        </span>
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
            >
              <div className="relative">
                <img
                  src={photo.url}
                  alt={`${photo.label} property photo ${index + 1}`}
                  className="h-48 w-full object-cover"
                />

                {index === 0 && (
                  <span className="absolute left-3 top-3 flex items-center gap-1 rounded-lg bg-[#102B4D] px-3 py-2 text-xs font-semibold text-white">
                    <Star size={14} />
                    Cover Photo
                  </span>
                )}
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#102B4D]">
                    Photo {index + 1}
                  </span>

                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => setCover(index)}
                      className="text-xs font-semibold text-[#B58A2A]"
                    >
                      Make Cover
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`photo-room-${photo.id}`}
                    className="mb-2 block text-xs font-medium text-gray-500"
                  >
                    Room / photo label
                  </label>

                  <select
                    id={`photo-room-${photo.id}`}
                    value={photo.label}
                    onChange={(event) =>
                      setLabel(index, event.target.value)
                    }
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                  >
                    {ROOM_LABELS.map((room) => (
                      <option key={room} value={room}>
                        {room}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2 border-t pt-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                      aria-label={`Move photo ${index + 1} left`}
                      className="rounded-lg border p-2 disabled:opacity-30"
                    >
                      <ArrowLeft size={17} />
                    </button>

                    <button
                      type="button"
                      disabled={index === photos.length - 1}
                      onClick={() => move(index, index + 1)}
                      aria-label={`Move photo ${index + 1} right`}
                      className="rounded-lg border p-2 disabled:opacity-30"
                    >
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => chooseFiles(index)}
                      aria-label={`Replace photo ${index + 1}`}
                      className="rounded-lg border p-2 text-[#102B4D]"
                    >
                      <RefreshCcw size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      aria-label={`Delete photo ${index + 1}`}
                      className="rounded-lg border p-2 text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl bg-gray-50 p-4">
        <div className="flex items-center gap-2 font-semibold text-[#102B4D]">
          <Camera size={18} />
          Photo recommendations
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Add at least five clear photos for a strong listing:
          living room, bedroom, bathroom, kitchen and exterior.
          Only one photo is required to continue testing
          the demo.
        </p>

        <p className="mt-3 text-xs text-gray-500">
          These images are stored only on this device.
          They are not uploaded to Firebase or published.
        </p>
      </div>
    </section>
  );
}