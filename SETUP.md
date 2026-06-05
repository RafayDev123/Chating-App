# Chat App Setup Guide

## Supabase Database Setup

To use this chat app, you need to create a `messages` table in your Supabase database.

### Steps:

1. **Go to your Supabase Project Dashboard**
   - URL: https://app.supabase.com/projects

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar

3. **Run the following SQL command** to create the messages table:

```sql
CREATE TABLE messages (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id text NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- Enable Row Level Security (optional but recommended)
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to read and insert messages (for anon key usage)
CREATE POLICY "Allow anon users to read messages" ON messages
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow anon users to insert messages" ON messages
  FOR INSERT TO anon WITH CHECK (true);
```

4. **Enable Real-time**
   - Go to your table settings
   - Toggle "Realtime" to ON for the messages table

5. **That's it!** Your chat app should now work with Supabase

## Running the App

```bash
npm run dev
```

The app will run on `http://localhost:5173`

## Features

- ✅ Real-time messaging with Supabase
- ✅ Material UI components
- ✅ User identification (stored in localStorage)
- ✅ Auto-scrolling to latest messages
- ✅ Clean, responsive design
- ✅ Error handling

## Environment Variables

The following variables are already configured in `.env.local`:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your anonymous API key
