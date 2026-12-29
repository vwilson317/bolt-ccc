/*
  # Dating preferences for community members

  - gender + interested_in: the deck only shows people who fit each other's preferences
  - instagram_reveal: 'instant' (anyone who swipes right) or 'match' (mutual likes only)
  - Intros sent before this existed have no preferences, so Dating is switched off
    for them; those members can send a new intro to join.
*/

ALTER TABLE community_members
  ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('woman', 'man', 'nonbinary')),
  ADD COLUMN IF NOT EXISTS interested_in TEXT[]
    CHECK (interested_in <@ ARRAY['woman', 'man', 'nonbinary']),
  ADD COLUMN IF NOT EXISTS instagram_reveal TEXT
    CHECK (instagram_reveal IN ('instant', 'match'));

UPDATE community_members
SET dating_opt_in = false
WHERE dating_opt_in
  AND (gender IS NULL OR interested_in IS NULL OR instagram_reveal IS NULL);

ALTER TABLE community_members DROP CONSTRAINT IF EXISTS community_members_dating_preferences;
ALTER TABLE community_members ADD CONSTRAINT community_members_dating_preferences CHECK (
  NOT dating_opt_in
  OR (gender IS NOT NULL
      AND interested_in IS NOT NULL AND cardinality(interested_in) > 0
      AND instagram_reveal IS NOT NULL)
);
