import { createClient } from '@supabase/supabase-js';

export async function POST({ request }) {
  try {
    const body = await request.json();
    const { order_id, payment_status, cf_payment_id } = body;

    if (!order_id) {
      return new Response(JSON.stringify({
        error: 'Missing order_id'
      }), { status: 400 });
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error('Supabase configuration missing');
      return new Response(JSON.stringify({
        error: 'Database configuration error'
      }), { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const statusMap = {
      'SUCCESS': 'success',
      'FAILED': 'failed',
      'PENDING': 'pending',
      'USER_DROPPED': 'failed',
      'CANCELLED': 'failed'
    };

    const mappedStatus = statusMap[payment_status] || 'pending';

    const { error } = await supabase
      .from('bookings')
      .update({
        payment_status: mappedStatus,
        cashfree_payment_id: cf_payment_id,
        updated_at: new Date().toISOString()
      })
      .eq('order_id', order_id);

    if (error) {
      console.error('Supabase update error:', error);
      return new Response(JSON.stringify({
        error: 'Failed to update booking'
      }), { status: 500 });
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'Webhook processed successfully'
    }), { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: error.message
    }), { status: 500 });
  }
}
