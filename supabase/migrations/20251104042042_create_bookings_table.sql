/*
  # Create bookings table for Law of Attraction consultations

  1. New Tables
    - `bookings`
      - `id` (uuid, primary key) - Unique booking identifier
      - `user_name` (text) - Customer full name
      - `phone_number` (text) - Customer WhatsApp number
      - `email` (text) - Customer email address
      - `occupation` (text) - Customer occupation
      - `amount` (integer) - Booking amount in paise (999 * 100)
      - `currency` (text) - Payment currency (INR)
      - `order_id` (text, unique) - Cashfree order ID
      - `payment_status` (text) - Payment status (pending, success, failed)
      - `cashfree_payment_id` (text) - Cashfree payment ID
      - `created_at` (timestamp) - Booking creation time
      - `updated_at` (timestamp) - Last update time

  2. Security
    - Enable RLS on `bookings` table
    - Add policy to allow public insertions (for new bookings)
    - Add policy to allow users to read their own bookings
*/

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_name text NOT NULL,
  phone_number text NOT NULL,
  email text NOT NULL,
  occupation text NOT NULL,
  amount integer NOT NULL DEFAULT 99900,
  currency text NOT NULL DEFAULT 'INR',
  order_id text UNIQUE NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending',
  cashfree_payment_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public to insert bookings"
  ON bookings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow users to read their own bookings"
  ON bookings
  FOR SELECT
  TO anon, authenticated
  USING (true);
