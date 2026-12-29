/*
  # Community members + dating swipes

  - Intros hold sensitive data (orientation, Instagram), so there are deliberately
    NO public policies. All access goes through the `community-members` Netlify
    function, which uses the service-role key and decides what each visitor sees.
  - New intros start as 'pending'. To publish one, set status to 'approved' in the
    Supabase table editor (or 'rejected' to discard it).
  - Someone who lost access can submit again: approving the new intro automatically
    retires older ones with the same Instagram handle.
*/

CREATE TABLE IF NOT EXISTS community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'replaced')),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  age INTEGER NOT NULL CHECK (age BETWEEN 18 AND 99),
  relationship_status TEXT NOT NULL,
  sexual_orientation TEXT NOT NULL,
  languages TEXT[] NOT NULL CHECK (cardinality(languages) > 0),
  fun_fact TEXT NOT NULL CHECK (char_length(fun_fact) BETWEEN 1 AND 280),
  instagram TEXT NOT NULL CHECK (instagram ~ '^[a-z0-9._]{1,30}$'),
  photo_key TEXT,
  rio_status TEXT NOT NULL CHECK (rio_status IN ('lives', 'visiting')),
  visit_start DATE,
  visit_end DATE,
  dating_opt_in BOOLEAN NOT NULL DEFAULT false,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (rio_status = 'lives' AND visit_start IS NULL AND visit_end IS NULL)
    OR (rio_status = 'visiting' AND visit_start IS NOT NULL AND visit_end IS NOT NULL
        AND visit_start <= visit_end)
  )
);

CREATE INDEX IF NOT EXISTS idx_community_members_status ON community_members (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_members_instagram ON community_members (instagram);

CREATE TABLE IF NOT EXISTS community_swipes (
  swiper_id UUID NOT NULL REFERENCES community_members (id) ON DELETE CASCADE,
  target_id UUID NOT NULL REFERENCES community_members (id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('left', 'right')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (swiper_id, target_id),
  CHECK (swiper_id <> target_id)
);

CREATE INDEX IF NOT EXISTS idx_community_swipes_target ON community_swipes (target_id);

ALTER TABLE community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_swipes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON community_members, community_swipes FROM anon, authenticated;
GRANT ALL ON community_members, community_swipes TO service_role;

CREATE OR REPLACE FUNCTION retire_older_community_intros()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE community_members
  SET status = 'replaced'
  WHERE instagram = NEW.instagram
    AND id <> NEW.id
    AND status IN ('pending', 'approved')
    AND created_at <= NEW.created_at;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS retire_older_community_intros_trigger ON community_members;
CREATE TRIGGER retire_older_community_intros_trigger
  AFTER INSERT OR UPDATE OF status ON community_members
  FOR EACH ROW
  WHEN (NEW.status = 'approved')
  EXECUTE FUNCTION retire_older_community_intros();
