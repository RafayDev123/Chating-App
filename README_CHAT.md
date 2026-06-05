# 💬 Chat App with Supabase & Material UI

A real-time chat application built with React, Supabase, and Material UI.

## 🎯 Features

- ✨ Real-time messaging with WebSocket support via Supabase
- 🎨 Material UI for beautiful, responsive design
- 👤 Anonymous user identification (stored in localStorage)
- 📱 Fully responsive and mobile-friendly
- ⚡ Fast and lightweight with Vite build tool
- 🔐 Supabase authentication and database

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A Supabase account

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install --legacy-peer-deps
```

### 2. Set Up Supabase Database

Go to your [Supabase Dashboard](https://app.supabase.com) and run this SQL in the SQL Editor:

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

-- Allow anonymous users to read and insert messages
CREATE POLICY "Allow anon users to read messages" ON messages
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow anon users to insert messages" ON messages
  FOR INSERT TO anon WITH CHECK (true);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

### 3. Environment Variables

The `.env.local` file is already configured with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://absbvdipmhuxfikfgfor.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/
│   └── ChatApp.jsx          # Main chat application component
├── lib/
│   └── supabaseClient.js    # Supabase client initialization
├── App.jsx                   # Root component
├── App.css                   # Styling
├── main.jsx                  # React entry point
└── index.css                 # Global styles
```

## 📦 Tech Stack

- **React 19** - UI library
- **Vite** - Build tool
- **Material UI** - Component library
- **Supabase** - Backend & database
- **Emotion** - CSS-in-JS

## 🎮 How to Use

1. Open the app in your browser
2. Start typing a message in the input field
3. Click "Send" or press Enter
4. Your messages appear on the right (blue)
5. Other users' messages appear on the left (gray)
6. Messages are stored in Supabase and synchronized in real-time

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

### Messages not showing up?
1. Check that the Supabase table is created correctly
2. Verify environment variables in `.env.local`
3. Check browser console for errors
4. Make sure Realtime is enabled on the messages table

### Connection errors?
1. Verify your Supabase project URL and anon key
2. Check your internet connection
3. Ensure CORS is enabled in Supabase

### Build issues?
```bash
npm install --legacy-peer-deps
npm run build
```

## 📝 Notes

- User IDs are generated and stored in localStorage
- Each user gets a unique identifier for message tracking
- Messages are automatically ordered by creation time
- The app scrolls to the latest message automatically

## 🎓 Learning Resources

- [Supabase Documentation](https://supabase.io/docs)
- [Material UI Documentation](https://mui.com/)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)

## 📄 License

MIT License

---

**Happy Chatting! 💬**
