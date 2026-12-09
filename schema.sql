-- SQL Schema for ZenTask
-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS zentasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'todo', -- todo, doing, done
  priority TEXT DEFAULT 'medium' -- low, medium, high
);

-- Enable RLS
ALTER TABLE zentasks ENABLE ROW LEVEL SECURITY;

-- Create a public policy for the demo (allows anyone to read/write)
CREATE POLICY "Public Access" ON zentasks FOR ALL USING (true) WITH CHECK (true);