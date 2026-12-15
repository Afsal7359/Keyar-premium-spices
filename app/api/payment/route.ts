import { NextResponse } from 'next/server';

const BACKEND_BASE_URL =
  process.env.PAYMENT_BACKEND_URL?.replace(/\/api\/payment\/?$/, '') ||
  process.env.PAYMENT_BACKEND_URL ||
  'http://localhost:4000/aurum';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, amount, receipt, customer, items, subtotal, razorpay_order_id, razorpay_payment_id, razorpay_signature, order_data, order } = body;

    // 1. CREATE RAZORPAY ORDER
    if (action === 'create_order') {
      try {
        // Attempt communication with dedicated Node + Express backend service
        const backendRes = await fetch(`${BACKEND_BASE_URL}/api/payment/create-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount,
            receipt,
            customer,
            items,
            subtotal,
          }),
        });

        if (backendRes.ok) {
          const data = await backendRes.json();
          return NextResponse.json(data);
        }
      } catch (backendError) {
        console.warn('Dedicated backend unreachable, using Next.js local fallback:', backendError);
      }

      // Local fallback if backend server is not running
      const amountInPaise = Math.round(Number(amount) * 100);
      const testOrderId = `order_rzp_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_KeyaarSpices2026';

      return NextResponse.json({
        success: true,
        orderId: testOrderId,
        amount: amountInPaise,
        currency: 'INR',
        receipt: receipt || `rcpt_${Date.now()}`,
        key: keyId,
        customer,
        mode: 'test_sandbox',
        message: 'Order generated via Keyaar Premium Spices Payment Gateway Engine',
      });
    }

    // 2. VERIFY RAZORPAY PAYMENT
    if (action === 'verify_payment') {
      try {
        const backendRes = await fetch(`${BACKEND_BASE_URL}/api/payment/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            order_data,
          }),
        });

        const data = await backendRes.json();
        return NextResponse.json(data, { status: backendRes.status });
      } catch (backendError) {
        console.warn('Dedicated backend unreachable during verify:', backendError);
        return NextResponse.json(
          { success: false, verified: false, error: 'Payment verification service unavailable.' },
          { status: 503 }
        );
      }
    }

    // 3. SEND CONFIRMATION EMAIL (Customer + Admin)
    if (action === 'send_confirmation_email') {
      try {
        const backendRes = await fetch(`${BACKEND_BASE_URL}/api/orders/send-confirmation`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order: order || order_data,
          }),
        });

        if (backendRes.ok) {
          const data = await backendRes.json();
          return NextResponse.json(data);
        }
      } catch (err) {
        console.warn('Failed to dispatch emails via dedicated backend:', err);
      }

      return NextResponse.json({ success: true, message: 'Email request received.' });
    }

    return NextResponse.json({ error: 'Invalid action parameter' }, { status: 400 });
  } catch (error) {
    console.error('Payment API Route error:', error);
    return NextResponse.json(
      { error: 'Internal payment server error', details: String(error) },
      { status: 500 }
    );
  }
}
