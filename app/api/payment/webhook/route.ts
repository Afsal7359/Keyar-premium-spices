import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const BACKEND_BASE_URL =
  process.env.PAYMENT_BACKEND_URL?.replace(/\/api\/payment\/?$/, '') ||
  process.env.NEXT_PUBLIC_PAYMENT_BACKEND_URL?.replace(/\/api\/payment\/?$/, '') ||
  'http://localhost:4000/aurum';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // 1. Forward to dedicated backend service first if running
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
      console.warn('Dedicated backend unreachable for webhook forward, handling in Next.js:', e);
    }

    // 2. Next.js standalone signature verification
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
        console.warn('[Next.js Webhook] Cryptographic signature check failed');
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    console.log(`[Next.js Razorpay Webhook] Received event: ${event}`);

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload.payload?.payment?.entity;
      const orderEntity = payload.payload?.order?.entity;
      const rzpOrderId = orderEntity?.id || paymentEntity?.order_id;
      const receipt = orderEntity?.receipt || paymentEntity?.notes?.receipt;
      const paymentId = paymentEntity?.id;

      if (isSupabaseConfigured && supabase) {
        // Try updating by receipt ID (e.g. KYR-2026-xxxx)
        if (receipt) {
          await supabase
            .from('orders')
            .update({
              payment_status: 'paid',
              razorpay_payment_id: paymentId,
              order_status: 'Processing',
            })
            .eq('id', receipt);
        }

        // Also update by razorpay_order_id if available
        if (rzpOrderId) {
          await supabase
            .from('orders')
            .update({
              payment_status: 'paid',
              razorpay_payment_id: paymentId,
              order_status: 'Processing',
            })
            .eq('razorpay_order_id', rzpOrderId);
        }
      }
    } else if (event === 'payment.failed') {
      const paymentEntity = payload.payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      const receipt = paymentEntity?.notes?.receipt;

      if (isSupabaseConfigured && supabase) {
        if (receipt) {
          await supabase.from('orders').update({ payment_status: 'failed' }).eq('id', receipt);
        }
        if (rzpOrderId) {
          await supabase.from('orders').update({ payment_status: 'failed' }).eq('razorpay_order_id', rzpOrderId);
        }
      }
    }

    return NextResponse.json({ status: 'ok', event, processedBy: 'nextjs_handler' });
  } catch (error) {
    console.error('Next.js webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing error', details: String(error) },
      { status: 500 }
    );
  }
}
