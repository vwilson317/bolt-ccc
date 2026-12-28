import { Handler } from '@netlify/functions';
import Stripe from 'stripe';

const EVENT_PATH = '/reveillon-solteiros';

// The price is fixed here so it can never be set from the browser.
const UNIT_AMOUNT = 7000; // R$70.00 in centavos

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.error('STRIPE_SECRET_KEY is not set');
    return { statusCode: 500, body: JSON.stringify({ error: 'Payment service not configured' }) };
  }

  const stripe = new Stripe(secretKey, { apiVersion: '2023-10-16' });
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
                'Inclui drink de boas-vindas e cadeira para o dia todo · 31 de dezembro de 2026, 8h · Posto 9, Ipanema, Rio de Janeiro',
            },
            unit_amount: UNIT_AMOUNT,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}${EVENT_PATH}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${EVENT_PATH}?cancelled=true`,
      metadata: { event: 'reveillon_singles_2026', event_date: '2026-12-31' },
    });

    return { statusCode: 200, body: JSON.stringify({ url: session.url }) };
  } catch (err) {
    console.error('Stripe error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to create checkout session' }) };
  }
};
