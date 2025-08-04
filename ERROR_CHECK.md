# MindMap Chat - Error Checking Guide

## 🔍 **Common Errors and Solutions**

### **1. Node.js/npm Not Found**
**Error**: `'npm' is not recognized as a command`
**Solution**: 
- Install Node.js from [nodejs.org](https://nodejs.org)
- Restart terminal after installation
- Verify with: `node --version` and `npm --version`

### **2. Missing Dependencies**
**Error**: `Cannot find module 'react'` or similar
**Solution**:
```bash
npm install
```

### **3. Port Already in Use**
**Error**: `Port 3000 is already in use`
**Solution**:
```bash
# Kill process on port 3000
npx kill-port 3000
# Or use different port
npm start -- --port 3001
```

### **4. Import Errors**
**Error**: `Module not found: Can't resolve './AppLocal'`
**Solution**: Check file paths and imports in:
- `src/index.js`
- `src/AppLocal.js`
- All page components

### **5. Tailwind CSS Not Working**
**Error**: Styles not applying
**Solution**:
```bash
# Rebuild Tailwind
npx tailwindcss -i ./src/index.css -o ./dist/output.css --watch
```

## 🛠️ **Pre-Installation Checklist**

### **System Requirements:**
- ✅ Node.js >= 16.0.0
- ✅ npm >= 8.0.0
- ✅ Modern web browser
- ✅ 2GB+ RAM available

### **File Structure Check:**
```
mindmap-chat/
├── package.json ✅
├── src/
│   ├── index.js ✅
│   ├── AppLocal.js ✅
│   ├── components/ ✅
│   ├── contexts/ ✅
│   ├── lib/ ✅
│   └── pages/ ✅
├── public/ ✅
├── tailwind.config.js ✅
└── postcss.config.js ✅
```

## 🚀 **Installation Commands**

### **Step 1: Install Dependencies**
```bash
npm install
```

### **Step 2: Start Development Server**
```bash
npm start
```

### **Step 3: Verify Installation**
- Open `http://localhost:3000`
- Should see the MindMap Chat homepage
- No console errors in browser

## 🔧 **Troubleshooting Commands**

### **Clear npm Cache**
```bash
npm cache clean --force
```

### **Delete node_modules and Reinstall**
```bash
rm -rf node_modules package-lock.json
npm install
```

### **Check for Updates**
```bash
npm outdated
npm update
```

### **Verify Package Installation**
```bash
npm list --depth=0
```

## 🐛 **Common Runtime Errors**

### **1. Browser Console Errors**
- Check browser console (F12)
- Look for JavaScript errors
- Verify all imports are correct

### **2. Local Storage Issues**
- Clear browser cache
- Check if localStorage is enabled
- Try incognito/private mode

### **3. File Upload Errors**
- Check file size limits (10MB)
- Verify file types (.txt, .md, .pdf)
- Ensure browser supports FileReader API

### **4. Mind Map Rendering Issues**
- Check if D3.js loaded correctly
- Verify ForceGraph2D component
- Check browser compatibility

## 📱 **Browser Compatibility**

### **Supported Browsers:**
- ✅ Chrome >= 90
- ✅ Firefox >= 88
- ✅ Safari >= 14
- ✅ Edge >= 90

### **Required Features:**
- ✅ ES6+ support
- ✅ LocalStorage API
- ✅ FileReader API
- ✅ Canvas API

## 🔒 **Security Considerations**

### **Local Version (Current Setup):**
- ✅ No external API calls
- ✅ Data stays in browser
- ✅ No authentication server
- ✅ No file upload to external servers

### **Production Version (Supabase):**
- ⚠️ Requires API keys
- ⚠️ Data stored externally
- ⚠️ Authentication required

## 📋 **Testing Checklist**

### **After Installation:**
- [ ] App loads without errors
- [ ] Homepage displays correctly
- [ ] Sign up/login works
- [ ] File upload functional
- [ ] Mind map visualization works
- [ ] Chat interface responsive
- [ ] Dashboard displays mind maps
- [ ] No console errors

### **Functionality Tests:**
- [ ] Create new mind map
- [ ] Upload text file
- [ ] Paste text content
- [ ] Chat with AI tutor
- [ ] Navigate between pages
- [ ] Delete mind maps
- [ ] View chat history

## 🆘 **Getting Help**

### **If Errors Persist:**
1. Check browser console (F12)
2. Verify Node.js version: `node --version`
3. Check npm version: `npm --version`
4. Clear browser cache
5. Try different browser
6. Check file permissions

### **Common Solutions:**
- Restart terminal/command prompt
- Restart development server
- Clear browser cache
- Update Node.js to latest LTS
- Check internet connection for npm install

## 📞 **Support**

For additional help:
- Check browser console for specific error messages
- Verify all files are in correct locations
- Ensure Node.js is properly installed
- Try running in a different directory 