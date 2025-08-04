-- MindMap Chat Database Setup
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Mind Maps Table
CREATE TABLE mind_maps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_name TEXT,
  content TEXT,
  mind_map_data JSONB,
  file_paths JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat History Table
CREATE TABLE chat_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  mind_map_id UUID REFERENCES mind_maps(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security on mind_maps
ALTER TABLE mind_maps ENABLE ROW LEVEL SECURITY;

-- Create policies for mind_maps
CREATE POLICY "Users can view own mind maps" ON mind_maps
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mind maps" ON mind_maps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mind maps" ON mind_maps
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own mind maps" ON mind_maps
  FOR DELETE USING (auth.uid() = user_id);

-- Enable Row Level Security on chat_history
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

-- Create policies for chat_history
CREATE POLICY "Users can view own chat history" ON chat_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat history" ON chat_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own chat history" ON chat_history
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own chat history" ON chat_history
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_mind_maps_user_id ON mind_maps(user_id);
CREATE INDEX idx_mind_maps_created_at ON mind_maps(created_at DESC);
CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_chat_history_mind_map_id ON chat_history(mind_map_id);
CREATE INDEX idx_chat_history_created_at ON chat_history(created_at DESC);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for mind_maps table
CREATE TRIGGER update_mind_maps_updated_at 
    BEFORE UPDATE ON mind_maps 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Storage policies (run these after creating the storage bucket)
-- Note: You need to create the 'uploaded-files' bucket in the Supabase dashboard first

-- Allow authenticated users to upload files
CREATE POLICY "Users can upload files" ON storage.objects
  FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND bucket_id = 'uploaded-files');

-- Allow users to view their own files
CREATE POLICY "Users can view own files" ON storage.objects
  FOR SELECT USING (auth.uid()::text = (storage.foldername(name))[1] AND bucket_id = 'uploaded-files');

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files" ON storage.objects
  FOR DELETE USING (auth.uid()::text = (storage.foldername(name))[1] AND bucket_id = 'uploaded-files');

-- Comments for documentation
COMMENT ON TABLE mind_maps IS 'Stores mind map data for each user';
COMMENT ON TABLE chat_history IS 'Stores chat interactions between users and AI tutor';
COMMENT ON COLUMN mind_maps.mind_map_data IS 'JSON structure containing the mind map nodes and relationships';
COMMENT ON COLUMN mind_maps.file_paths IS 'JSON array of uploaded file paths in storage'; 