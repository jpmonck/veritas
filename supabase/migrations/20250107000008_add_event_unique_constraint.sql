-- Add unique constraint on event_name for biblical_events
-- This allows upsert operations to work properly

ALTER TABLE biblical_events
ADD CONSTRAINT biblical_events_event_name_unique UNIQUE (event_name);

