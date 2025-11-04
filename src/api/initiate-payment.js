export async function POST({ request }) {
  const { user_name, email, phone_number, occupation } = await request.json();

  if (!user_name || !email || !phone_number) {
    return new Response(JSON.stringify({
      error: 'Missing required fields'
    }), { status: 400 });
  }

  const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  const amount = 999;
  const currency = 'INR';

  const cashfreeAppId = import.meta.env.CASHFREE_APP_ID;
  const cashfreeSecretKey = import.meta.env.CASHFREE_SECRET_KEY;
  const cashfreeEnv = import.meta.env.CASHFREE_ENV || 'PRODUCTION';

  if (!cashfreeAppId || !cashfreeSecretKey) {
    return new Response(JSON.stringify({
      error: 'Payment gateway not configured'
    }), { status: 500 });
  }

  const baseUrl = cashfreeEnv === 'PRODUCTION'
    ? 'https://api.cashfree.com/pg/orders'
    : 'https://sandbox.cashfree.com/pg/orders';

  const returnUrl = `${import.meta.env.SITE}/payment-success?order_id=${orderId}`;
  const notifyUrl = `${import.meta.env.SITE}/api/webhook-payment`;

  const payload = {
    order_id: orderId,
    order_amount: amount,
    order_currency: currency,
    customer_details: {
      customer_id: `CUST-${Date.now()}`,
      customer_name: user_name,
      customer_email: email,
      customer_phone: phone_number,
    },
    order_meta: {
      return_url: returnUrl,
      notify_url: notifyUrl,
    },
  };

  const authHeader = Buffer.from(
    `${cashfreeAppId}:${cashfreeSecretKey}`
  ).toString('base64');

  try {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authHeader}`,
        'X-Client-Id': cashfreeAppId,
        'X-Client-Secret': cashfreeSecretKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Cashfree error:', data);
      return new Response(JSON.stringify({
        error: 'Failed to create payment session',
        details: data
      }), { status: 400 });
    }

    return new Response(JSON.stringify({
      success: true,
      order_id: orderId,
      payment_session_id: data.payment_session_id,
    }), { status: 200 });
  } catch (error) {
    console.error('Payment API error:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: error.message
    }), { status: 500 });
  }
}
