CREATE TABLE staff_sourcing_contacts (
  phone TEXT PRIMARY KEY CHECK(length(phone)=12 AND substr(phone,1,2)='91' AND substr(phone,3,1) IN ('6','7','8','9') AND phone NOT GLOB '*[^0-9]*'),
  source TEXT NOT NULL CHECK(source IN ('To-Let board','Direct referral','Owner shared','Other')),
  area TEXT NOT NULL DEFAULT '',
  source_reference TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','owner','broker','unavailable','do not contact')),
  permission TEXT NOT NULL DEFAULT 'unknown' CHECK(permission IN ('unknown','granted','declined')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK((permission = 'declined') = (status = 'do not contact'))
);
CREATE INDEX staff_sourcing_updated ON staff_sourcing_contacts(updated_at DESC);
