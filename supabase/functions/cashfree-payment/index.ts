import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.0";
import { v4 as uuidv4 } from "npm:uuid@9.0.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const cashfreeAppId = Deno.env.get("CASHFREE_APP_ID");
    const cashfreeSecretKey = Deno.env.get("CASHFREE_SECRET_KEY");
    const cashfreeEnv = Deno.env.get("CASHFREE_ENV") || "PRODUCTION";

    if (!supabaseUrl || !supabaseServiceKey || !cashfreeAppId || !cashfreeSecretKey) {
      return new Response(
        JSON.stringify({
          error: "Missing environment variables",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { user_name, phone_number, email, occupation } = await req.json();

    if (!user_name || !phone_number || !email || !occupation) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const orderId = `ORD-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const amount = 99900;
    const currency = "INR";

    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .insert([
        {
          user_name,
          phone_number,
          email,
          occupation,
          order_id: orderId,
          amount,
          currency,
          payment_status: "pending",
        },
      ])
      .select()
      .single();

    if (bookingError) {
      return new Response(
        JSON.stringify({
          error: "Failed to create booking",
          details: bookingError.message,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const baseUrl = cashfreeEnv === "PRODUCTION" 
      ? "https://api.cashfree.com/pg/orders"
      : "https://sandbox.cashfree.com/pg/orders";

    const cashfreePayload = {
      order_id: orderId,
      order_amount: 999,
      order_currency: currency,
      customer_details: {
        customer_id: `CUST-${booking.id.substring(0, 12)}`,
        customer_name: user_name,
        customer_email: email,
        customer_phone: phone_number,
      },
      order_meta: {
        return_url: `${supabaseUrl.replace("/rest/v1", "")}/auth/v1/callback?redirect_to=${encodeURIComponent(Deno.env.get("PUBLIC_URL") || "https://example.com")}/payment-success?order_id=${orderId}`,
        notify_url: `${supabaseUrl.replace("/rest/v1", "")}/functions/v1/cashfree-webhook`,
      },
      settlements: {
        enabled: true,
      },
    };

    const authHeader = Buffer.from(
      `${cashfreeAppId}:${cashfreeSecretKey}`
    ).toString("base64");

    const cashfreeResponse = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authHeader}`,
        "X-Client-Id": cashfreeAppId,
        "X-Client-Secret": cashfreeSecretKey,
      },
      body: JSON.stringify(cashfreePayload),
    });

    const cashfreeData = await cashfreeResponse.json() as any;

    if (!cashfreeResponse.ok) {
      return new Response(
        JSON.stringify({
          error: "Failed to create Cashfree order",
          details: cashfreeData,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        order_id: orderId,
        payment_session_id: cashfreeData.payment_session_id,
        booking_id: booking.id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});