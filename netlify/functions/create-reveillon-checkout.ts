import { Handler } from '@netlify/functions';
import Stripe from 'stripe';
import { EVENT_END, EVENT_ID, EVENT_PATH, PRICES, getTicketTier } from '../../src/lib/reveillon';

/**
 * POST: opens a Stripe checkout. The price is decided here, by date, never by the browser.
 * GET ?session_id=: tells the success page whether that checkout was really paid.
 */
export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST' && event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.error('STRIPE_SECRET_KEY is not set');
    return { statusCode: 500, body: JSON.stringify({ error: 'Payment service not configured' }) };
  }

  const stripe = new Stripe(secretKey, { apiVersion: '2023-10-16' });

  if (event.httpMethod === 'GET') {
    try {
      const session = await stripe.checkout.sessions.retrieve(event.queryStringParameters?.session_id || '');
      if (session.metadata?.event !== EVENT_ID) {
        return { statusCode: 404, body: JSON.stringify({ error: 'Not found' }) };
      }
      return {
        statusCode: 200,
        body: JSON.stringify({
          paid: session.payment_status === 'paid',
          amount: (session.amount_total ?? 0) / 100,
          tier: session.metadata.tier,
        }),
      };
    } catch (err) {
      console.error('Stripe session lookup failed:', err);
      return { statusCode: 404, body: JSON.stringify({ error: 'Not found' }) };
    }
  }

  const now = Date.now();
  if (now >= EVENT_END) {
    return { statusCode: 410, body: JSON.stringify({ error: 'Ticket sales have ended' }) };
  }
  const tier = getTicketTier(now);
  const origin = event.headers.origin || 'https://cariocacoastalclub.com';

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: 'Réveillon Encontro de Solteiros',
              description:
                'Inclui drink de boas-vindas e cadeira para o dia todo · 31 de dezembro de 2026, 9h · Posto 9, Ipanema, Rio de Janeiro',
            },
            unit_amount: PRICES[tier] * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      // Stripe's minimum is 30 minutes; keeps early bird checkouts from staying open into the 31st.
      expires_at: Math.floor(now / 1000) + 31 * 60,
      success_url: `${origin}${EVENT_PATH}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${EVENT_PATH}?cancelled=true`,
      metadata: { event: EVENT_ID, event_date: '2026-12-31', tier },
    });

    return { statusCode: 200, body: JSON.stringify({ url: session.url }) };
  } catch (err) {
    console.error('Stripe error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to create checkout session' }) };
  }
};
