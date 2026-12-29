/*
  # Neighborhood for community members

  - The neighborhood someone lives or is staying in, used to show approximate distances.
  - Valid values live in src/data/communityOptions.ts and are checked by the
    `community-members` function. NULL for intros sent before this existed.
*/

ALTER TABLE community_members ADD COLUMN IF NOT EXISTS neighborhood TEXT;
