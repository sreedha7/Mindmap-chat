# MindMap Chat - Smart Study Assistant

A modern web application that transforms study materials into interactive mind maps with AI-powered tutoring. Built with React, Tailwind CSS, and Supabase.

## 🚀 Features

- **Interactive Mind Maps**: Upload PDFs, text files, or paste content to generate visual mind maps
- **AI Tutor**: Ask questions about your study materials and get context-specific answers
- **User Authentication**: Secure login with email/password and Google OAuth
- **File Management**: Upload and organize study materials with drag-and-drop interface
- **Real-time Chat**: Interactive AI chat interface for studying
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Secure Storage**: All data stored securely in Supabase with Row-Level Security

## 🛠️ Tech Stack

- **Frontend**: React 18, Tailwind CSS, Lucide React Icons
- **Backend**: Supabase (Database, Authentication, Storage)
- **Visualization**: React Force Graph 2D (D3.js)
- **File Upload**: React Dropzone
- **Routing**: React Router DOM
- **State Management**: React Context API

## 📋 Prerequisites

- Node.js 16+ and npm
- Supabase account
- OpenAI API key (optional, for enhanced AI features)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd mindmap-chat
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Create the following tables in your Supabase database:

#### Users Table (auto-created by Supabase Auth)
```sql
-- This table is automatically created by Supabase Auth
-- No additional setup needed
```

#### Mind Maps Table
```sql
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

-- Enable Row Level Security
ALTER TABLE mind_maps ENABLE ROW LEVEL SECURITY;

-- Create policy for users to access only their mind maps
CREATE POLICY "Users can view own mind maps" ON mind_maps
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mind maps" ON mind_maps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mind maps" ON mind_maps
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own mind maps" ON mind_maps
  FOR DELETE USING (auth.uid() = user_id);
```

#### Chat History Table
```sql
CREATE TABLE chat_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  mind_map_id UUID REFERENCES mind_maps(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

-- Create policy for users to access only their chat history
CREATE POLICY "Users can view own chat history" ON chat_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat history" ON chat_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

#### Storage Setup
1. Go to Storage in your Supabase dashboard
2. Create a new bucket called `uploaded-files`
3. Set the bucket to private
4. Create a storage policy:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Users can upload files" ON storage.objects
  FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND bucket_id = 'uploaded-files');

-- Allow users to view their own files
CREATE POLICY "Users can view own files" ON storage.objects
  FOR SELECT USING (auth.uid()::text = (storage.foldername(name))[1] AND bucket_id = 'uploaded-files');

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files" ON storage.objects
  FOR DELETE USING (auth.uid()::text = (storage.foldername(name))[1] AND bucket_id = 'uploaded-files');
```

### 4. Configure Environment Variables

1. Copy the example environment file:
```bash
cp env.example .env.local
```

2. Update `.env.local` with your Supabase credentials:
```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_OPENAI_API_KEY=your_openai_api_key
```

### 5. Start the Development Server

```bash
npm start
```

The application will be available at `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── LoadingSpinner.js
│   └── Navbar.js
├── contexts/           # React contexts
│   └── AuthContext.js
├── lib/               # Utility libraries
│   └── supabase.js
├── pages/             # Page components
│   ├── Dashboard.js
│   ├── Home.js
│   ├── Login.js
│   ├── MindMapView.js
│   ├── SignUp.js
│   └── Upload.js
├── App.js             # Main app component
├── index.js           # App entry point
└── index.css          # Global styles
```

## 🔧 Configuration

### Authentication
The app uses Supabase Auth with the following providers:
- Email/Password authentication
- Google OAuth (requires setup in Supabase dashboard)

### File Upload
- Supported formats: PDF, TXT, MD
- Maximum file size: 10MB
- Files are stored in Supabase Storage

### AI Integration
Currently uses mock AI responses. To integrate with OpenAI:
1. Add your OpenAI API key to environment variables
2. Update the `generateAIResponse` function in `MindMapView.js`
3. Implement proper prompt engineering for your use case

## 🚀 Deployment

### Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `build` folder to Netlify

3. Add environment variables in Netlify dashboard

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## 🔒 Security Features

- Row-Level Security (RLS) enabled on all tables
- User authentication required for all protected routes
- File access restricted to authenticated users
- Secure file upload with size and type validation

## 🎨 Customization

### Styling
The app uses Tailwind CSS for styling. Customize colors and themes in `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Customize your primary color palette
        50: '#eff6ff',
        500: '#3b82f6',
        600: '#2563eb',
        // ...
      }
    }
  }
}
```

### AI Integration
To integrate with different AI services, modify the `generateAIResponse` function in `MindMapView.js`.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the Supabase documentation
- Review the React and Tailwind CSS documentation

## 🔮 Future Enhancements

- [ ] Real-time collaboration features
- [ ] Export mind maps to various formats
- [ ] Advanced AI features with OpenAI integration
- [ ] Mobile app version
- [ ] Offline support
- [ ] Advanced mind map editing tools
- [ ] Integration with learning management systems

---

Built with ❤️ using React, Tailwind CSS, and Supabase 