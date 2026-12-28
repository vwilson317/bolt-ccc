# PostHog Dashboard Schema (Community + Projects)

This schema is for the new build-in-public landing model, where `/` is the community page and projects drive engagement.

## 1) Event Dictionary

### Core events

- `community_home_viewed`
  - Trigger: when `CommunityHome` loads.
  - Properties:
    - `page` (`community_home`)
    - `project_count` (number)
    - `category` (`Community Home`)

- `community_project_action_clicked`
  - Trigger: any project card action click.
  - Properties:
    - `action_type` (`project_open` | `whatsapp_join`)
    - `page` (`community_home`)
    - `project_id` (string)
    - `project_name` (string)
    - `project_status` (`live` | `building` | `idea`)
    - `target_type` (`internal` | `external` | `whatsapp`)
    - `target_url` (string)
    - `category` (`Community Home`)

### Existing events still relevant

- `$pageview` (already captured manually in app hook)
- `cta_clicked` (legacy CTAs across older pages)

## 2) Recommended Dashboard (8 Insights)

Create a dashboard named: **Community / Projects Funnel**.

1. **Landing Traffic**
   - Type: Trend
   - Event: `community_home_viewed`
   - Breakdown: none
   - Interval: daily

2. **Project Action Clicks (All)**
   - Type: Trend
   - Event: `community_project_action_clicked`
   - Breakdown: `action_type`

3. **WhatsApp Joins by Project**
   - Type: Trend
   - Event: `community_project_action_clicked`
   - Filter: `action_type = whatsapp_join`
   - Breakdown: `project_name`

4. **Project Opens by Project**
   - Type: Trend
   - Event: `community_project_action_clicked`
   - Filter: `action_type = project_open`
   - Breakdown: `project_name`

5. **CTR: Home View -> Any Project Action**
   - Type: Funnel
   - Steps:
     1. `community_home_viewed`
     2. `community_project_action_clicked`
   - Conversion window: 1 day

6. **CTR: Home View -> WhatsApp Join**
   - Type: Funnel
   - Steps:
     1. `community_home_viewed`
     2. `community_project_action_clicked` with `action_type = whatsapp_join`
   - Conversion window: 1 day

7. **Action Mix by Project Status**
   - Type: Pie (or Bar)
   - Event: `community_project_action_clicked`
   - Breakdown: `project_status`
   - Optional second breakdown: `action_type`

8. **Destination Type Split**
   - Type: Pie
   - Event: `community_project_action_clicked`
   - Breakdown: `target_type`

## 3) Useful Filters and Breakdowns

- Global filters:
  - `page = community_home`
  - `category = Community Home`
- Breakdown priority:
  1. `project_name`
  2. `action_type`
  3. `project_status`
  4. `target_type`

## 4) KPI Targets (Starter)

- Home -> Any action conversion: **>= 15%**
- Home -> WhatsApp join conversion: **>= 5%**
- `live` projects should outperform `idea` projects on `project_open` rate.

## 5) Naming/Tracking Rules Going Forward

- Keep event names snake_case and stable.
- Add new project cards without renaming existing `project_id`s.
- Reuse `community_project_action_clicked` for any future project CTA.
- Add new `action_type` values only when needed (example: `waitlist_join`).

## 6) Next Iteration (Optional)

If you want deeper attribution, add these properties to both community events:

- `utm_source`
- `utm_medium`
- `utm_campaign`
- `referrer_domain`

Then add dashboard panels for source-level conversion and WhatsApp join efficiency by campaign.

## 7) Thais Promo Metrics (Follow -> Claim Pass -> Badge Unlock)

Use this for the promo URL:

- `/projects/carioca-coastal-club?promo=thais-follow`

### Event dictionary

- `promo_landing_viewed`
  - Trigger: promo visitor lands on home with `promo=thais-follow`.
  - Properties:
    - `promo_id` (`thais-follow`)
    - `promo_source` (`home_instagram_section`)
    - `instagram_handle` (`thai.82ipanema`)
    - `page_path` (string)
    - `full_path` (string)
    - `badge_previously_unlocked` (boolean)
    - `validation_model` (`follow_plus_identifier`)

- `thais_instagram_clicked`
  - Trigger: visitor clicks "Follow Thais on Instagram".
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`
    - `badge_already_unlocked` (boolean)

- `thais_claim_identifier_submitted`
  - Trigger: visitor submits email or phone in claim field.
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`
    - `identifier_type` (`email` | `phone`)

- `thais_claim_invalid_identifier`
  - Trigger: visitor submits invalid claim identifier format.
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`

- `thais_claim_created`
  - Trigger: new discount pass claim is persisted (or existing record updated) after follow step.
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`
    - `identifier_type` (`email` | `phone`)
    - `was_existing` (boolean)

- `thais_claim_restored`
  - Trigger: returning user restores badge using existing identifier record.
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`
    - `restore_source` (`auto_lookup` | `manual_lookup`)
    - `identifier_type` (`email` | `phone`)

- `thais_badge_unlocked`
  - Trigger: badge is unlocked after successful claim path.
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`
    - `identifier_type` (`email` | `phone`)
    - `unlock_status` (`new_unlock` | `existing_record_unlocked`)

- `thais_badge_unlock_blocked`
  - Trigger: visitor tries to claim before clicking follow.
  - Properties:
    - `promo_id`, `promo_source`, `instagram_handle`, `page_path`, `full_path`
    - `block_reason` (`follow_step_not_completed`)
    - `identifier_type` (`email` | `phone`)

### Dashboard configuration (9 insights)

Create a dashboard named: **Thais Promo Funnel**.

1. **Promo Traffic**
   - Type: Trend
   - Event: `promo_landing_viewed`
   - Breakdown: none
   - Interval: daily
   - Filter: `promo_id = thais-follow`

2. **Instagram Follow Clicks**
   - Type: Trend
   - Event: `thais_instagram_clicked`
   - Breakdown: `badge_already_unlocked`
   - Interval: daily
   - Filter: `promo_id = thais-follow`

3. **Claim Identifier Submissions**
   - Type: Trend
   - Event: `thais_claim_identifier_submitted`
   - Breakdown: `identifier_type`
   - Interval: daily
   - Filter: `promo_id = thais-follow`

4. **Badge Unlocks**
   - Type: Trend
   - Event: `thais_badge_unlocked`
   - Breakdown: `unlock_status`
   - Interval: daily
   - Filter: `promo_id = thais-follow`

5. **Restore Successes**
   - Type: Trend
   - Event: `thais_claim_restored`
   - Breakdown: `restore_source`
   - Interval: daily
   - Filter: `promo_id = thais-follow`

6. **Unlock Block Rate**
   - Type: Trend
   - Event: `thais_badge_unlock_blocked`
   - Breakdown: `block_reason`
   - Interval: daily
   - Filter: `promo_id = thais-follow`

7. **Funnel: Landing -> Follow Click**
   - Type: Funnel
   - Steps:
     1. `promo_landing_viewed` where `promo_id = thais-follow`
     2. `thais_instagram_clicked` where `promo_id = thais-follow`
   - Conversion window: 1 day

8. **Funnel: Landing -> Claim -> Badge Unlock**
   - Type: Funnel
   - Steps:
     1. `promo_landing_viewed` where `promo_id = thais-follow`
     2. `thais_claim_identifier_submitted` where `promo_id = thais-follow`
     3. `thais_badge_unlocked` where `promo_id = thais-follow` and `unlock_status = new_unlock`
   - Conversion window: 7 days

9. **Funnel: Landing -> Follow Click -> Claim -> Badge Unlock**
   - Type: Funnel (4 steps)
   - Steps:
     1. `promo_landing_viewed` where `promo_id = thais-follow`
     2. `thais_instagram_clicked` where `promo_id = thais-follow`
     3. `thais_claim_identifier_submitted` where `promo_id = thais-follow`
     4. `thais_badge_unlocked` where `promo_id = thais-follow` and `unlock_status = new_unlock`
   - Conversion window: 7 days

### Recommended global dashboard filters

- `promo_id = thais-follow`
- Date range: last 30 days

### Starter KPI targets

- Landing -> Follow click conversion: **>= 45%**
- Landing -> New badge unlock conversion: **>= 25%**
- Unlock blocked events / promo landings: **<= 10%**

## Réveillon Singles Event (homepage until Dec 31, 2026)

All events carry `event_name = reveillon_singles_2026`. Payment events also carry
`payment_method` (`pix` | `card`), and most carry `ticket_tier` (`early_bird` | `event_day`) and `price`.

| Event | When |
| --- | --- |
| `event_landing_page_viewed` | Page opened |
| `payment_method_selected` | PIX or card tab tapped |
| `pix_code_copied` | PIX code copied |
| `whatsapp_receipt_clicked` | PIX buyer opens WhatsApp to send the receipt (closest signal to a PIX sale) |
| `ticket_purchase_started` | Card buyer sent to Stripe |
| `ticket_purchase_success` | Stripe confirmed the payment. Has `revenue` and `currency` |
| `ticket_purchase_cancelled` / `ticket_checkout_failed` / `ticket_purchase_unverified` | Card problems |
| `faq_opened` | FAQ answer opened, with `question` (no `event_name`) |
| `event_shared` / `add_to_calendar_clicked` | Share and calendar buttons |

Clicks on the hero ticket button, Instagram and WhatsApp group are `cta_clicked` with `cta_type`
`ticket_scroll`, `community_instagram` and `community_whatsapp`.

Suggested insights: funnel `event_landing_page_viewed` -> `ticket_purchase_started` -> `ticket_purchase_success`;
funnel `event_landing_page_viewed` -> `pix_code_copied` -> `whatsapp_receipt_clicked`; sum of `revenue` on
`ticket_purchase_success`. PIX payments are not confirmed automatically, so check them in the bank app.

## Feedback button

- `feedback_opened`: the form was opened. Properties: `page`.
- `feedback_submitted`: feedback was saved. Properties: `type` (`bug` | `feature` | `other`), `page`.
- `feedback_failed`: saving failed. Properties: `type`, `page`, `reason`.

The message and contact details are never sent to PostHog. They are stored in Netlify Blobs and shown at `/feedback-inbox`.
