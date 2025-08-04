# MindMap Chat Setup Guide

This guide provides setup instructions for both Supabase (production) and Local Storage (development) versions of the MindMap Chat application.

## 🚀 Quick Start Options

### Option 1: With Supabase (Recommended for Production)

### Option 2: Without Supabase (Local Development)

---

## Option 1: Supabase Setup (Production Ready)

### Step 1: Create Supabase Project

1. **Sign up/Login to Supabase**
   - Go to [supabase.com](https://supabase.com)
   - Create an account or sign in

2. **Create New Project**
   - Click "New Project"
   - Choose your organization
   - Fill in project details:
     - **Name**: `mindmap-chat`
     - **Database Password**: Create a strong password (save this!)
     - **Region**: Choose closest to your location
   - Click "Create new project"
   - Wait for project to be ready (2-3 minutes)

### Step 2: Set Up Database

1. **Open SQL Editor**
   - In your Supabase dashboard, go to **SQL Editor**
   - Click "New query"

2. **Run Database Setup**
   - Copy the entire content from `database-setup.sql`
   - Paste it into the SQL editor
   - Click "Run" to execute all commands

3. **Verify Tables Created**
   - Go to **Table Editor**
   - You should see `mind_maps` and `chat_history` tables

### Step 3: Create Storage Bucket

1. **Go to Storage**
   - In your Supabase dashboard, click **Storage**

2. **Create Bucket**
   - Click "Create a new bucket"
   - Enter:
     - **Name**: `uploaded-files`
     - **Public bucket**: **Unchecked** (keep private)
   - Click "Create bucket"

### Step 4: Get API Credentials

1. **Go to Settings > API**
   - Copy your **Project URL** (looks like: `https://xyz.supabase.co`)
   - Copy your **Anon public key** (starts with `eyJ...`)

### Step 5: Configure Environment

1. **Create Environment File**
   ```bash
   cp env.example .env.local
   ```

2. **Add Your Credentials**
   ```env
   REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### Step 6: Install Dependencies & Start

```bash
npm install
npm start
```

---

## Option 2: Local Storage Setup (Development)

### Step 1: Switch to Local Version

1. **Update src/index.js**
   ```javascript
   // Change this line:
   import App from './App';
   
   // To this:
   import App from './AppLocal';
   ```

2. **Update src/AppLocal.js**
   - Replace the Dashboard import:
   ```javascript
   // Change this line:
   import Dashboard from './pages/Dashboard';
   
   // To this:
   import Dashboard from './pages/DashboardLocal';
   ```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Start Development Server

```bash
npm start
```

### Step 4: Test the Application

- Open `http://localhost:3000`
- Sign up with any email/password
- Upload files or paste text
- Create mind maps and chat with AI

---

## 🔧 Configuration Details

### Environment Variables

#### For Supabase Version:
```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_OPENAI_API_KEY=your_openai_api_key (optional)
```

#### For Local Version:
No environment variables needed!

### Database Schema

The application uses these main tables:

- **mind_maps**: Stores mind map data and metadata
- **chat_history**: Stores AI chat conversations
- **auth.users**: User accounts (auto-created by Supabase)

### Storage Structure

- **uploaded-files**: Private bucket for user uploads
- Files organized by user ID: `{user_id}/{timestamp}_{filename}`

---

## 🚀 Deployment

### Deploy to Netlify

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Drag the `build` folder to Netlify
   - Or connect your GitHub repository

3. **Add Environment Variables**
   - In Netlify dashboard, go to Site settings > Environment variables
   - Add your Supabase credentials

### Deploy to Vercel

1. **Connect Repository**
   - Connect your GitHub repo to Vercel

2. **Add Environment Variables**
   - In Vercel dashboard, add your environment variables

3. **Deploy**
   - Vercel will automatically deploy on push to main branch

---

## 🔒 Security Features

### Supabase Version:
- ✅ Row-Level Security (RLS) enabled
- ✅ User authentication required
- ✅ File access restricted to authenticated users
- ✅ Secure API endpoints

### Local Version:
- ✅ Local storage isolation
- ✅ No external dependencies
- ✅ Data stays on user's device

---

## 🐛 Troubleshooting

### Common Issues:

1. **"Supabase client not initialized"**
   - Check your environment variables
   - Ensure `.env.local` file exists

2. **"Database connection failed"**
   - Verify your Supabase project is active
   - Check your API credentials

3. **"File upload failed"**
   - Ensure storage bucket exists
   - Check storage policies

4. **"Authentication not working"**
   - Verify Supabase Auth is enabled
   - Check redirect URLs in Supabase settings

### Local Version Issues:

1. **"Data not persisting"**
   - Check browser localStorage is enabled
   - Clear browser cache if needed

2. **"App not loading"**
   - Ensure you're using `AppLocal` instead of `App`
   - Check console for JavaScript errors

---

## 📱 Testing

### Test Accounts (Local Version):
- **Email**: `test@example.com`
- **Password**: `password123`
- Or use any email/password combination

### Test Files:
- Create a `.txt` file with some content
- Or paste text directly into the upload form

---

## 🔄 Switching Between Versions

### From Local to Supabase:
1. Update `src/index.js` to import `App` instead of `AppLocal`
2. Set up Supabase following Option 1
3. Add environment variables

### From Supabase to Local:
1. Update `src/index.js` to import `AppLocal` instead of `App`
2. Remove environment variables
3. Clear browser data if needed

---

## 📞 Support

- **Supabase Issues**: Check [Supabase Documentation](https://supabase.com/docs)
- **React Issues**: Check [React Documentation](https://reactjs.org/docs)
- **Local Version Issues**: Check browser console for errors

---

## 🎯 Next Steps

1. **Customize the UI**: Modify colors in `tailwind.config.js`
2. **Add AI Integration**: Update `generateAIResponse` function
3. **Add More Features**: Extend the mind map functionality
4. **Deploy**: Choose your preferred hosting platform

Happy coding! 🚀 