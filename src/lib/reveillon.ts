// Shared by the site and netlify/functions/create-reveillon-checkout.ts, so the
// price shown and the price charged always come from the same place.
export const EVENT_ID = 'reveillon_singles_2026';
export const EVENT_PATH = '/reveillon-solteiros';
export const EVENT_FLYER = '/reveillon-solteiros.jpg';
/** Wide version of the flyer for link previews. */
export const EVENT_SHARE_IMAGE = '/reveillon-share.jpg';
/** Instagram post with the flyer, which raffle entrants reshare to their story. */
export const EVENT_INSTAGRAM_POST = 'https://www.instagram.com/p/DhfaKidp2xU/';
export const FREE_TICKET_PATH = '/ingresso-gratis';
/** Raffle entries close and winners are announced (Wednesday, Rio time). */
export const RAFFLE_END = new Date('2026-12-30T17:55:00-03:00').getTime();
export const EVENT_START = new Date('2026-12-31T09:00:00-03:00').getTime();
/** The homepage goes back to the Alva page at this moment (midnight in Rio). */
export const EVENT_END = new Date('2027-01-01T00:00:00-03:00').getTime();

/** Number that receives PIX receipts and questions. */
export const CONTACT_WHATSAPP = '5521990532728';

/** Early bird runs through December 30, Rio time. */
export const EARLY_BIRD_END = new Date('2026-12-31T00:00:00-03:00').getTime();
export const PRICES = { early_bird: 70, event_day: 100 } as const; // BRL
export type TicketTier = keyof typeof PRICES;

export const getTicketTier = (now: number): TicketTier =>
  now < EARLY_BIRD_END ? 'early_bird' : 'event_day';
