import { NextResponse } from 'next/server';
import crypto from 'crypto';

const BACKEND_BASE_URL =
  process.env.PAYMENT_BACKEND_URL?.replace(/\/api\/payment\/?$/, '') ||
  process.env.NEXT_PUBLIC_PAYMENT_BACKEND_URL?.replace(/\/api\/payment\/?$/, '') ||
  'http://localhost:4000/aurum';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // 1. Forward to oneBackend aurum service
    try {
      const backendRes = await fetch(`${BACKEND_BASE_URL}/api/payment/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': signature || '',
        },
        body: rawBody,
      });

      const data = await backendRes.json();
      return NextResponse.json(data, { status: backendRes.status });
    } catch (e) {
      console.warn('Dedicated backend unreachable for webhook forward:', e);
    }

    // 2. Standalone signature verification fallback
    if (webhookSecret && !signature) {
      return NextResponse.json({ error: 'Missing webhook signature' }, { status: 400 });
    }
    if (webhookSecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
      const signatureBuffer = Buffer.from(signature, 'utf8');

      if (
        expectedBuffer.length !== signatureBuffer.length ||
        !crypto.timingSafeEqual(expectedBuffer, signatureBuffer)
      ) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    const payload = JSON.parse(rawBody);
    return NextResponse.json({ received: true, event: payload.event });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Webhook processing failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
