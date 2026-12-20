CREATE TABLE listings (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  published_at TEXT NOT NULL
);
CREATE INDEX listings_publication ON listings(published_at DESC);
CREATE TABLE rental_photos (
  listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK(position BETWEEN 1 AND 12),
  bytes BLOB NOT NULL CHECK(length(bytes) BETWEEN 12 AND 280000),
  PRIMARY KEY (listing_id, position)
);
CREATE TABLE cover_activity (
  listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  visitor TEXT NOT NULL,
  arm INTEGER NOT NULL CHECK(arm IN (0,1)),
  clicked INTEGER NOT NULL DEFAULT 0 CHECK(clicked IN (0,1)),
  PRIMARY KEY (listing_id, visitor)
);
