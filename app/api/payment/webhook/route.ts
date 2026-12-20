import { NextResponse } from 'next/server';

/**
 * Razorpay webhook relay. If the Razorpay dashboard points at this site
 * (https://<site>/api/payment/webhook), the raw body and signature are passed
 * unchanged to the aurum backend, which verifies the signature and updates the
 * order. Nothing is accepted here on its own: if the backend can't be reached
 * we return 502 so Razorpay retries later.
 */
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/aurum/api').replace(/\/+$/, '');

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature') || '';
  try {
    const backendRes = await fetch(`${API_BASE}/payment/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': signature },
      body: rawBody,
      cache: 'no-store',
    });
    const data = await backendRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendRes.status });
  } catch (err) {
    console.error('Webhook relay: backend unreachable', err);
    return NextResponse.json({ error: 'Backend unavailable' }, { status: 502 });
  }
}
