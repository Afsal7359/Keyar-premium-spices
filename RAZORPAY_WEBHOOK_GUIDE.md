# Keyaar Premium Spices — Razorpay Gateway & Webhook Integration Guide

This guide walks you through connecting your **Razorpay Payment Gateway**, configuring **Razorpay Webhooks** (for local development and production), and updating **Base URLs** after deployment.

---

## 1. Quick Architecture Overview

```
Customer Checkout 
      │
      ▼
Razorpay Checkout Modal (Cards, UPI, Netbanking, Wallets)
      │
      ├───────────────────────┬───────────────────────┐
      ▼                       ▼                       ▼
Immediate Callback       HMAC Signature          Razorpay Webhook
(payment_id, order_id)   Verification (/verify)  (payment.captured, order.paid)
      │                       │                       │
      └───────────────────────┼───────────────────────┘
                              ▼
            1. Save Order (DB + LocalStorage)
            2. Auto-Create Customer Account & Auto-Login
            3. Dispatch Customer + Admin Email Receipts
            4. Redirect to /order-success/[orderId]
```

---

## 2. Environment Variables Setup

### Local Development:
- **Frontend** (`.env.local`):
  ```env
  NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YourKeyHere
  PAYMENT_BACKEND_URL=http://localhost:5001/api/payment
  NEXT_PUBLIC_SITE_URL=http://localhost:3000
  ```

- **Backend** (`backend/.env`):
  ```env
  PORT=5001
  FRONTEND_URL=http://localhost:3000
  RAZORPAY_KEY_ID=rzp_test_YourKeyHere
  RAZORPAY_KEY_SECRET=YourRazorpaySecretHere
  RAZORPAY_WEBHOOK_SECRET=YourWebhookSecretHere
  ```

---

## 3. How to Obtain Razorpay API Keys

1. Log in to the [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Toggle between **Test Mode** (for development) or **Live Mode** (for production).
3. Go to **Settings** (left sidebar) ➔ **API Keys**.
4. Click **Generate Key** (or Regenerate Key).
5. Copy:
   - **Key Id** (starts with `rzp_test_...` or `rzp_live_...`) ➔ Paste into `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
   - **Key Secret** ➔ Paste into `RAZORPAY_KEY_SECRET`.

---

## 4. How to Set Up Razorpay Webhook

Razorpay Webhooks notify your server asynchronously when payments succeed or fail, ensuring orders are confirmed even if a customer closes their browser during payment redirect.

### Step 4.1: Choose Your Webhook URL

#### A. For Local Development (Localhost):
Razorpay's servers cannot reach `http://localhost:5001` directly. You can expose your local port using **ngrok** or **localtunnel**:

1. Run ngrok in your terminal:
   ```bash
   npx ngrok http 5001
   ```
   *(Or for Next.js webhook endpoint: `npx ngrok http 3000`)*
2. Ngrok provides a public HTTPS forwarding URL like:
   `https://a1b2-your-subdomain.ngrok-free.app`
3. Your Webhook URL will be:
   `https://a1b2-your-subdomain.ngrok-free.app/api/payment/webhook`

#### B. For Production (After Deploy):
Once deployed to your domain (e.g. Vercel, Railway, Render, VPS):
- Your Webhook URL will be:
  `https://your-domain.com/api/payment/webhook`

---

### Step 4.2: Add Webhook in Razorpay Dashboard

1. In [Razorpay Dashboard](https://dashboard.razorpay.com), go to **Settings** ➔ **Webhooks**.
2. Click **+ Add New Webhook**.
3. Fill in the fields:
   - **Webhook URL**:
     `https://your-domain.com/api/payment/webhook` (or your ngrok URL for localhost)
   - **Secret**:
     Enter a strong unique password / string (e.g. `KeyaarSpicesWebhookSecret2026!`).
     *(Important: Copy this value into `RAZORPAY_WEBHOOK_SECRET` in both your `.env` and `backend/.env`)*
   - **Alert Email**: Enter your notification email.
   - **Active Events**: Select these 3 essential events:
     - `order.paid`
     - `payment.captured`
     - `payment.failed`
4. Click **Create Webhook**.

---

## 5. How to Update Base URLs After Deployment

When you deploy your website and backend:

1. **Frontend Hosting (e.g., Vercel / Netlify)**:
   Add these Environment Variables in your hosting project settings:
   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_... (your Live Key)
   PAYMENT_BACKEND_URL=https://your-backend-api.com/api/payment
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

2. **Backend Hosting (e.g., Railway / Render / VPS)**:
   Add these Environment Variables:
   ```env
   PORT=5001
   FRONTEND_URL=https://your-domain.com
   RAZORPAY_KEY_ID=rzp_live_...
   RAZORPAY_KEY_SECRET=your_live_key_secret
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

3. **Update Razorpay Dashboard**:
   - Go to **Settings** ➔ **Webhooks** ➔ Edit Webhook.
   - Replace the test/ngrok URL with your live URL:
     `https://your-backend-api.com/api/payment/webhook` (or `https://your-domain.com/api/payment/webhook`).

---

## 6. Testing the Payment & Guest Auto-Login

1. Add items to your cart and proceed to Checkout (`/checkout`).
2. If ordering as a guest, fill in your name, email, and shipping address.
3. Choose **Razorpay Online Payment** and click **Pay with Razorpay**.
4. The official **Razorpay Checkout** popup will appear with UPI, Cards, Netbanking.
5. In Razorpay Test Mode:
   - For UPI: Select UPI ➔ enter `success@razorpay`.
   - For Card: Use Razorpay test card `4111 1111 1111 1111`, any future expiry, CVV `123`, and click OTP Success.
6. Upon payment completion:
   - Your order is verified cryptographically.
   - An account is **automatically created** for your email.
   - You are **automatically logged in**.
   - You are redirected to `/order-success/[orderId]`.
   - All details, invoice, and tracking are saved locally and in the database.
   - You can click **My Account & Orders** (`/account`) to see your order history and profile anytime!
