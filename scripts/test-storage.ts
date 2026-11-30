import {
  blobPathname,
  isListingPhotoStoragePath,
  pickAuthorizedStorageKeys,
} from "../src/lib/storage";

const stored = [
  "https://abc.private.blob.vercel-storage.com/listings/admin/listing-1/photo-1.jpg",
  "listings/admin/listing-1/photo-2.jpg",
];

console.assert(
  blobPathname(stored[0]) === "listings/admin/listing-1/photo-1.jpg",
  "extracts private blob pathname from URL"
);

console.assert(
  isListingPhotoStoragePath(stored[0], "admin", "listing-1"),
  "allows exact app upload prefix"
);

console.assert(
  !isListingPhotoStoragePath(
    "https://example.com/other/listings/admin/listing-1/photo.jpg",
    "admin",
    "listing-1"
  ),
  "rejects URLs that only contain the listing path later"
);

console.assert(
  !isListingPhotoStoragePath(
    "listings/admin/listing-1/../secret.jpg",
    "admin",
    "listing-1"
  ),
  "rejects traversal segments"
);

const authorized = pickAuthorizedStorageKeys(
  [
    stored[0],
    "listings/admin/listing-1/photo-1.jpg",
    "listings/admin/listing-1/photo-2.jpg",
    "listings/admin/listing-1/not-stored.jpg",
    "private/backup.jpg",
  ],
  stored
);

console.assert(authorized.includes(stored[0]), "allows stored URL key");
console.assert(
  authorized.includes("listings/admin/listing-1/photo-1.jpg"),
  "allows normalized pathname for stored URL"
);
console.assert(
  authorized.includes("listings/admin/listing-1/photo-2.jpg"),
  "allows stored pathname"
);
console.assert(
  !authorized.includes("listings/admin/listing-1/not-stored.jpg"),
  "rejects listing-shaped paths not stored in DB"
);
console.assert(
  !authorized.includes("private/backup.jpg"),
  "rejects unrelated private blob path"
);

console.log("storage authorization checks passed");
