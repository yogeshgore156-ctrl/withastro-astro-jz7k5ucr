# Cashfree Payment Integration Setup Guide

## Overview

This project has integrated Cashfree as the payment gateway for booking law of attraction consultations. The complete payment flow handles booking creation, payment processing, and success/failure redirects.

## Architecture

### Payment Flow

1. **Booking Form** (`/book`) - User enters details and clicks "Pay Now ₹999"
2. **API Initiation** (`/api/initiate-payment`) - Creates booking record and initiates payment session
3. **Cashfree SDK** - Redirects user to Cashfree payment gateway
4. **Payment Processing** - User completes payment
5. **Success/Failure** - Redirects to payment-success or payment-failed page
6. **Webhook** - Cashfree sends payment status to webhook handler

## Required Environment Variables

Add these to your `.env` file:

```
CASHFREE_APP_ID=<your-cashfree-app-id>
CASHFREE_SECRET_KEY=<your-cashfree-secret-key>
CASHFREE_ENV=PRODUCTION  # or SANDBOX for testing
```

## Step 1: Create Cashfree Account

1. Visit [Cashfree Dashboard](https://dashboard.cashfree.com)
2. Sign up or log in to your account
3. Navigate to Settings → API Keys
4. Copy your App ID and Secret Key
5. Add them to your `.env` file

## Step 2: Configure Webhook

1. Go to Cashfree Dashboard → Settings → Webhooks
2. Add a new webhook with the following details:
   - **Webhook URL**: `https://yourdomain.com/api/webhook-payment`
   - **Event**: `PAYMENT_SUCCESS_WEBHOOK` and `PAYMENT_FAILURE_WEBHOOK`
   - **Active**: Toggle ON

Replace `yourdomain.com` with your actual domain.

## Step 3: Database Setup

The database automatically creates a `bookings` table with the following structure:

- `id` (UUID) - Booking identifier
- `user_name` (text) - Customer name
- `phone_number` (text) - WhatsApp number
- `email` (text) - Customer email
- `occupation` (text) - Customer occupation
- `amount` (integer) - Amount in paise (99900 = ₹999)
- `currency` (text) - INR
- `order_id` (text, unique) - Cashfree order ID
- `payment_status` (text) - pending, success, failed
- `cashfree_payment_id` (text) - Cashfree payment ID
- `created_at` (timestamp) - Creation time
- `updated_at` (timestamp) - Last update time

## Step 4: Configure Return URLs

The system automatically handles return URLs. After payment:
- **Success**: Redirects to `/payment-success?order_id=<ORDER_ID>`
- **Failure**: Redirects to `/payment-failed?error=<ERROR_TYPE>`

## Step 5: WhatsApp Integration

Update the WhatsApp number in these files:

### payment-success.astro
```javascript
const phoneNumber = '919999999999'; // Update this with your WhatsApp number
```

### payment-failed.astro
```javascript
// In the helper text and error details
```

### book.astro
```javascript
// Already configured with placeholder, update as needed
```

## Step 6: Test the Integration

### Sandbox Testing

1. Set `CASHFREE_ENV=SANDBOX` in your `.env`
2. Use Cashfree's test card details:
   - Card Number: `4111111111111111`
   - Expiry: Any future date (e.g., 12/25)
   - CVV: Any 3 digits (e.g., 123)
   - Name: Any name
   - OTP: `123456`

3. Complete a booking and test the payment flow

### Production Deployment

1. Change `CASHFREE_ENV=PRODUCTION` in your `.env`
2. Ensure webhook URL is accessible from the internet
3. Test with real payments (start with small amounts)

## Payment Flow Details

### 1. Booking Form (`/book`)

User fills in:
- Full Name
- WhatsApp Number (10 digits)
- Email Address
- Occupation (dropdown)

Validation is performed before payment initiation.

### 2. API Endpoint (`/api/initiate-payment`)

```javascript
POST /api/initiate-payment
Content-Type: application/json

{
  "user_name": "John Doe",
  "phone_number": "9999999999",
  "email": "john@example.com",
  "occupation": "entrepreneur"
}
```

Response:
```json
{
  "success": true,
  "order_id": "ORD-1234567890-abc123de",
  "payment_session_id": "session_xxxx",
  "booking_id": "uuid"
}
```

### 3. Payment Success Page (`/payment-success`)

Displays:
- Success checkmark animation
- Order ID
- Amount paid (₹999)
- Confirmation details
- WhatsApp button to contact team
- Confetti animation

### 4. Payment Failed Page (`/payment-failed`)

Displays:
- Error icon
- Error message (specific to failure reason)
- Retry button (returns to booking page)
- Back button
- Support contact information

## Error Handling

The system handles these error scenarios:

- **Cancelled**: User cancelled payment
- **Timeout**: Payment session expired
- **Invalid**: Invalid payment details
- **Declined**: Card declined by bank
- **Network**: Network connectivity issues

Each error shows a specific message to help the user.

## Webhook Handler (`/api/webhook-payment`)

Receives payment status updates from Cashfree:

```json
{
  "order_id": "ORD-1234567890-abc123de",
  "payment_status": "SUCCESS",
  "cf_payment_id": "12345678"
}
```

Updates booking status in database:
- SUCCESS → success
- FAILED → failed
- PENDING → pending
- USER_DROPPED → failed
- CANCELLED → failed

## Debugging

### Check Payment Status

Query the database:
```sql
SELECT * FROM bookings WHERE order_id = 'ORD-1234567890-abc123de';
```

### Enable Console Logging

In development, check browser console for:
- Payment initiation logs
- Cashfree SDK initialization
- Redirect confirmations

### Common Issues

1. **"Missing environment variables"**
   - Ensure CASHFREE_APP_ID and CASHFREE_SECRET_KEY are in .env

2. **"Payment session ID not received"**
   - Verify Cashfree credentials are correct
   - Check API response in browser network tab

3. **Webhook not updating database**
   - Verify webhook URL is accessible
   - Check webhook logs in Cashfree dashboard
   - Ensure SUPABASE credentials are correct

4. **Payment stuck on gateway**
   - Check browser console for JavaScript errors
   - Verify Cashfree SDK is loading correctly
   - Try in an incognito/private window

## Support

For issues:
1. Check Cashfree Dashboard for payment logs
2. Review Supabase logs for database errors
3. Check browser console for client-side errors
4. Contact Cashfree support: support@cashfree.com

## Security Notes

- Never expose CASHFREE_SECRET_KEY in client-side code
- All payments use HTTPS
- RLS policies restrict database access
- Webhook data is validated before processing
- Amounts are hardcoded (₹999) to prevent manipulation

## Future Enhancements

- Add email notifications on payment success/failure
- Implement SMS notifications
- Add admin dashboard to view bookings
- Support multiple payment amounts
- Add payment retry logic
- Implement email confirmations with booking details
