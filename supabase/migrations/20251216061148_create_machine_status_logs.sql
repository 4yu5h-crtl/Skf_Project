-- Drop the existing table completely to start fresh
DROP TABLE IF EXISTS machine_status_logs CASCADE;

-- Create table with 8 machine columns (as per Image 80d9f0.jpg)
CREATE TABLE machine_status_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  token_no TEXT NOT NULL,
  channel_no TEXT NOT NULL,
  shift TEXT NOT NULL,
  date TEXT NOT NULL,
  machine_1_status TEXT NOT NULL, -- NDT-OR
  machine_2_status TEXT NOT NULL, -- NDT-IR
  machine_3_status TEXT NOT NULL, -- MMA
  machine_4_status TEXT NOT NULL, -- ABG
  machine_5_status TEXT NOT NULL, -- XHF (Cone Ht.)
  machine_6_status TEXT NOT NULL, -- MVR
  machine_7_status TEXT NOT NULL, -- MISSING ROLLER
  machine_8_status TEXT NOT NULL, -- CHECKED BY
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable Row Level Security
ALTER TABLE machine_status_logs ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to insert their own records
CREATE POLICY "Users can insert their own logs"
  ON machine_status_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create policy to allow users to view their own records
CREATE POLICY "Users can view their own logs"
  ON machine_status_logs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_machine_logs_user_date ON machine_status_logs(user_id, date DESC);
CREATE INDEX idx_machine_logs_token_no ON machine_status_logs(token_no);

-- Add comments explaining the table structure
COMMENT ON TABLE machine_status_logs IS 'Machine monitoring logs with 8 machines as per requirements';
COMMENT ON COLUMN machine_status_logs.machine_1_status IS 'Machine 1: NDT-OR status';
COMMENT ON COLUMN machine_status_logs.machine_2_status IS 'Machine 2: NDT-IR status';
COMMENT ON COLUMN machine_status_logs.machine_3_status IS 'Machine 3: MMA status';
COMMENT ON COLUMN machine_status_logs.machine_4_status IS 'Machine 4: ABG status';
COMMENT ON COLUMN machine_status_logs.machine_5_status IS 'Machine 5: XHF (Cone Ht.) status';
COMMENT ON COLUMN machine_status_logs.machine_6_status IS 'Machine 6: MVR status';
COMMENT ON COLUMN machine_status_logs.machine_7_status IS 'Machine 7: MISSING ROLLER status';
COMMENT ON COLUMN machine_status_logs.machine_8_status IS 'Machine 8: CHECKED BY status';