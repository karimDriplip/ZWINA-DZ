-- ── ZWINA DZ — Initialisation base de données ───────────────────────────────

-- Table principale : salons
CREATE TABLE IF NOT EXISTS salons (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  category        TEXT NOT NULL DEFAULT 'Coiffure',
  address         TEXT,
  phone           TEXT,
  whatsapp_number TEXT,
  instagram       TEXT,
  image_url       TEXT,
  photos          TEXT[] DEFAULT '{}',
  description     TEXT,
  tier            TEXT NOT NULL DEFAULT 'FREE' CHECK (tier IN ('FREE','BRONZE','SILVER','GOLD')),
  is_listed       BOOLEAN DEFAULT false,
  rating          NUMERIC(3,1) DEFAULT 0,
  review_count    INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Table : avis
CREATE TABLE IF NOT EXISTS reviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id      UUID REFERENCES salons(id) ON DELETE CASCADE,
  author_name   TEXT NOT NULL,
  rating        INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT,
  status        TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT reviews_unique_entry UNIQUE (salon_id, author_name)
);

-- Table : abonnements
CREATE TABLE IF NOT EXISTS subscriptions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id    UUID REFERENCES salons(id) ON DELETE CASCADE,
  tier        TEXT NOT NULL,
  starts_at   TIMESTAMPTZ DEFAULT NOW(),
  ends_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- RLS : lecture publique
ALTER TABLE salons      ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews     ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read salons"    ON salons    FOR SELECT USING (true);
CREATE POLICY "Public read reviews"   ON reviews   FOR SELECT USING (true);
CREATE POLICY "Public insert reviews" ON reviews   FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update salons"  ON salons    FOR UPDATE USING (true);
CREATE POLICY "Public insert salons"  ON salons    FOR INSERT WITH CHECK (true);
CREATE POLICY "Public delete salons"  ON salons    FOR DELETE USING (true);
CREATE POLICY "Public update reviews" ON reviews   FOR UPDATE USING (true);
CREATE POLICY "Public delete reviews" ON reviews   FOR DELETE USING (true);
CREATE POLICY "Public read subs"      ON subscriptions FOR SELECT USING (true);
CREATE POLICY "Public insert subs"    ON subscriptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Public delete subs"    ON subscriptions FOR DELETE USING (true);
