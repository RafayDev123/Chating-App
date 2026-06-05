# Supabase Database Setup Instructions

## Step 1: Go to Supabase Dashboard
1. Visit: https://app.supabase.com/projects
2. Click on your project: **absbvdipmhuxfikfgfor**

## Step 2: Open SQL Editor
1. In the left sidebar, click **SQL Editor**
2. Click **New Query**

## Step 3: Copy and Paste This SQL

```sql
-- Create messages table
CREATE TABLE messages (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id text NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Create index for better performance
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- Enable Row Level Security
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to read messages
CREATE POLICY "Allow anon users to read messages" ON messages
  FOR SELECT TO anon USING (true);

-- Allow anonymous users to insert messages
CREATE POLICY "Allow anon users to insert messages" ON messages
  FOR INSERT TO anon WITH CHECK (true);

-- Enable Realtime for this table
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

## Step 4: Execute the Query
1. Click the **Play button** (▶️) or press `Ctrl+Enter`
2. You should see: "Success. No rows returned."

## Step 5: Verify Table Creation
1. Go to the **Table Editor** in the left sidebar
2. You should see a **messages** table with these columns:
   - `id` (bigint, primary key)
   - `user_id` (text)
   - `content` (text)
   - `created_at` (timestamp)

## Step 6: Check Realtime is Enabled
1. Click on the **messages** table
2. Go to the **Realtime** tab at the top
3. Make sure the toggle is **ON** (blue)

## If You Get an Error

### Error: "table already exists"
- This means the table was already created. Try deleting it first:
  ```sql
  DROP TABLE IF EXISTS messages CASCADE;
  ```
  Then run the CREATE TABLE script above.

### Error: "policy already exists"
- The policies already exist. You can safely ignore this if the table was created.

## After Setup
1. Refresh your chat app at http://localhost:5173/
2. Try sending a message
3. You should see it appear in the chat interface

---

Need help? Check your Supabase logs:
- Go to **Logs** in the sidebar
- Look for any SQL errors
