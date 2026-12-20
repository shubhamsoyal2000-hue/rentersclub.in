CREATE TABLE staff_leads (
  id TEXT PRIMARY KEY,
  property_type TEXT NOT NULL CHECK(property_type IN ('1RK','1BHK','2BHK','3BHK','4BHK+')),
  area TEXT NOT NULL CHECK(area IN ('Sushant Lok Phase 1','Sector 43','Sector 52')),
  rent INTEGER NOT NULL CHECK(rent BETWEEN 1 AND 10000000),
  source_channel TEXT NOT NULL CHECK(source_channel IN ('Facebook','Reddit','Marketplace','Referral','Direct owner','Other')),
  source_url TEXT NOT NULL DEFAULT '',
  source_reference TEXT NOT NULL DEFAULT '',
  source_posted_at TEXT NOT NULL DEFAULT '',
  available_from TEXT NOT NULL DEFAULT '',
  owner_contact TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','confirmed','on hold','rented')),
  owner_confirmed_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX staff_leads_source_link ON staff_leads(source_url) WHERE source_url <> '';
CREATE UNIQUE INDEX staff_leads_source_reference ON staff_leads(source_channel, lower(source_reference)) WHERE source_url = '' AND source_reference <> '';
CREATE INDEX staff_leads_updated ON staff_leads(updated_at DESC);
