/*
  # Import intros collected outside the site (scripts/import-community-intros.ts)

  - Group intros are often missing details, so imported rows may leave them out.
    The intro form still requires everything.
  - import_key: identifies an imported person. NULL for intros sent with the form.
  - replaces: the imported intro this one updates; it is retired once this is approved.
  - community_imports remembers everyone ever imported (as a hash), so running an
    import again never duplicates people or brings back someone who deleted their intro.
*/

ALTER TABLE community_members
  ADD COLUMN IF NOT EXISTS import_key TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS replaces UUID REFERENCES community_members (id) ON DELETE SET NULL,
  ALTER COLUMN age DROP NOT NULL,
  ALTER COLUMN fun_fact DROP NOT NULL,
  ALTER COLUMN instagram DROP NOT NULL,
  ALTER COLUMN rio_status DROP NOT NULL,
  DROP CONSTRAINT IF EXISTS community_members_languages_check,
  DROP CONSTRAINT IF EXISTS community_members_complete;

ALTER TABLE community_members ADD CONSTRAINT community_members_complete CHECK (
  (import_key IS NOT NULL AND NOT dating_opt_in)
  OR (age IS NOT NULL AND fun_fact IS NOT NULL AND instagram IS NOT NULL
      AND rio_status IS NOT NULL AND cardinality(languages) > 0)
);

CREATE TABLE IF NOT EXISTS community_imports (
  key TEXT PRIMARY KEY,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE community_imports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON community_imports FROM anon, authenticated;
GRANT ALL ON community_imports TO service_role;

CREATE OR REPLACE FUNCTION retire_older_community_intros()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE community_members
  SET status = 'replaced'
  WHERE (instagram = NEW.instagram OR id = NEW.replaces)
    AND id <> NEW.id
    AND status IN ('pending', 'approved')
    AND created_at <= NEW.created_at;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;
