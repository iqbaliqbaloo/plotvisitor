export type DemoListingStatus =
  | "pending_approval"
  | "approved"
  | "changes_required"
  | "rejected";

export type DemoPhoto = {
  id: string;
  blob: Blob;
  label: string;
};

export type DemoListing = {
  id: string;
  reference: string;
  status: DemoListingStatus;
  submittedAt: string;
  details: Record<string, unknown>;
  photos: DemoPhoto[];
};

const LISTING_DB = "plotvisitor-short-stay-demo-listings";
const LISTING_STORE = "listings";

function openDB(
  name: string,
  store: string,
  version?: number
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = version
      ? indexedDB.open(name, version)
      : indexedDB.open(name);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(store)) {
        request.result.createObjectStore(store, {
          keyPath: name === LISTING_DB ? "id" : undefined,
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Database unavailable"));
  });
}

async function getDraftPhotos(): Promise<DemoPhoto[]> {
  const db = await openDB(
    "plotvisitor-short-stay-photos",
    "drafts"
  );

  try {
    return await new Promise((resolve, reject) => {
      if (!db.objectStoreNames.contains("drafts")) {
        resolve([]);
        return;
      }

      const tx = db.transaction("drafts", "readonly");
      const request = tx.objectStore("drafts").get("short-stay-v2");

      request.onsuccess = () => {
        const data = request.result;
        resolve(Array.isArray(data) ? data : []);
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export async function submitDemoListing(
  details: Record<string, unknown>
): Promise<DemoListing> {
  const photos = await getDraftPhotos();

  if (photos.length < 1) {
    throw new Error("Upload at least one property photo first.");
  }

  const validPhotos = photos.every(
    (p) =>
      typeof p.id === "string" &&
      p.blob instanceof Blob &&
      typeof p.label === "string"
  );

  if (!validPhotos) {
    throw new Error("Saved photo data is invalid.");
  }

  const id = crypto.randomUUID();

  const listing: DemoListing = {
    id,
    reference: `PV-DEMO-${id.slice(0, 8).toUpperCase()}`,
    status: "pending_approval",
    submittedAt: new Date().toISOString(),
    details,
    photos,
  };

  const db = await openDB(LISTING_DB, LISTING_STORE, 1);

  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(LISTING_STORE, "readwrite");
      tx.objectStore(LISTING_STORE).add(listing);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }

  return listing;
}

export async function getDemoListings(): Promise<DemoListing[]> {
  const db = await openDB(LISTING_DB, LISTING_STORE, 1);

  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(LISTING_STORE, "readonly");
      const request = tx.objectStore(LISTING_STORE).getAll();

      request.onsuccess = () =>
        resolve((request.result as DemoListing[]) ?? []);

      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}
