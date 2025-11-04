# Quick Start Guide - Cashfree Payment Integration

## In 5 Minutes

### 1. Get Cashfree Credentials
- Visit https://dashboard.cashfree.com
- Sign up or login
- Go to Settings → API Keys
- Copy App ID and Secret Key

### 2. Add to .env
```env
CASHFREE_APP_ID=your_app_id_here
CASHFREE_SECRET_KEY=your_secret_key_here
CASHFREE_ENV=SANDBOX
```

### 3. Configure Webhook
1. Go to Cashfree Dashboard
2. Settings → Webhooks
3. Click Add Webhook
4. URL: `https://yourdomain.com/api/webhook-payment`
5. Save

### 4. Test
- Go to `/book`
- Fill form
- Click "Pay Now ₹999"
- Use test card: `4111111111111111`, CVV: `123`, Date: `12/25`, OTP: `123456`

### 5. Deploy to Production
- Update `CASHFREE_ENV=PRODUCTION` in production .env
- Update webhook URL to production domain
- Test with real card

## Payment Flow

```
User Form → Payment Init → Cashfree Gateway → Success/Failed → Database Updated
```

## Pages

- `/book` - Booking form
- `/payment-success` - Success page
- `/payment-failed` - Failure page

## Database

- Table: `bookings`
- Records: All bookings with payment status
- Query: Check booking by `order_id`

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Payment gateway not responding" | Check API credentials |
| "Booking not created" | Check database connection |
| "Webhook not triggering" | Verify webhook URL is public |
| "Test card rejected" | Use `4111111111111111` |

## Key Files

- `src/pages/book.astro` - Booking form
- `src/api/initiate-payment.js` - Payment API
- `src/api/webhook-payment.js` - Webhook handler
- `CASHFREE_SETUP.md` - Detailed docs

## Important Notes

✓ Amount is fixed at ₹999 (cannot be changed via API)
✓ All payments use HTTPS
✓ Bookings are stored in Supabase
✓ WhatsApp number required from user

## Support

- Cashfree: support@cashfree.com
- Docs: https://docs.cashfree.com
- Dashboard: https://dashboard.cashfree.com

## What's Automated

✅ Form validation
✅ Payment session creation
✅ Order ID generation
✅ Database record creation
✅ Payment status tracking
✅ Success/failure redirects
✅ Webhook handling
✅ Email ready (just add your service)

## Update WhatsApp Number

Edit these files to change WhatsApp contact:
- `src/pages/payment-success.astro` - Line ~334
- `src/pages/payment-failed.astro` - Line ~128
- `src/pages/book.astro` - Line ~560
