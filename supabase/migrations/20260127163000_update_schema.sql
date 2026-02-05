-- Remove the 8th machine column as the app only tracks 7 machines
ALTER TABLE machine_status_logs DROP COLUMN IF EXISTS machine_8_status;

-- Update table comment
COMMENT ON TABLE machine_status_logs IS 'Machine monitoring logs with 7 machines';

-- Add constraints for Channel Names
-- First, ensure existing data is valid (optional, but good practice if we could run it. 
-- Since we are just defining the schema for the user, we assume they will handle data cleanup if needed)
ALTER TABLE machine_status_logs ADD CONSTRAINT check_channel_valid CHECK (
  channel_no IN (
    'TRB T3',
    'TRB T4',
    'TRB T5',
    'TRB T6',
    'DGBB 2',
    'DGBB 3',
    'DGBB 4',
    'DGBB 5',
    'DGBB 8',
    'DGBB 12',
    'DGBB 13'
  )
);

-- Add constraints for Statuses
-- We apply this check to all machine status columns
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_1_status CHECK (machine_1_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_2_status CHECK (machine_2_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_3_status CHECK (machine_3_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_4_status CHECK (machine_4_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_5_status CHECK (machine_5_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_6_status CHECK (machine_6_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
ALTER TABLE machine_status_logs ADD CONSTRAINT check_machine_7_status CHECK (machine_7_status IN ('OK-Working', 'By Pass', 'Not Set', 'Setting'));
