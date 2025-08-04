// Local Storage utilities for development without Supabase

const STORAGE_KEYS = {
  USER: 'mindmap_user',
  MIND_MAPS: 'mindmap_maps',
  CHAT_HISTORY: 'mindmap_chat_history',
  FILES: 'mindmap_files'
};

export const localStorage = {
  // User management
  getCurrentUser: () => {
    const user = window.localStorage.getItem(STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser: (user) => {
    window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  clearCurrentUser: () => {
    window.localStorage.removeItem(STORAGE_KEYS.USER);
  },

  // Mind maps management
  getMindMaps: (userId) => {
    const maps = window.localStorage.getItem(STORAGE_KEYS.MIND_MAPS);
    const allMaps = maps ? JSON.parse(maps) : [];
    return allMaps.filter(map => map.user_id === userId);
  },

  saveMindMap: (mindMap) => {
    const maps = window.localStorage.getItem(STORAGE_KEYS.MIND_MAPS);
    const allMaps = maps ? JSON.parse(maps) : [];
    
    if (mindMap.id) {
      // Update existing
      const index = allMaps.findIndex(m => m.id === mindMap.id);
      if (index !== -1) {
        allMaps[index] = { ...allMaps[index], ...mindMap, updated_at: new Date().toISOString() };
      }
    } else {
      // Create new
      const newMap = {
        ...mindMap,
        id: Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      allMaps.push(newMap);
    }
    
    window.localStorage.setItem(STORAGE_KEYS.MIND_MAPS, JSON.stringify(allMaps));
    return mindMap.id ? mindMap : allMaps[allMaps.length - 1];
  },

  deleteMindMap: (id) => {
    const maps = window.localStorage.getItem(STORAGE_KEYS.MIND_MAPS);
    const allMaps = maps ? JSON.parse(maps) : [];
    const filteredMaps = allMaps.filter(map => map.id !== id);
    window.localStorage.setItem(STORAGE_KEYS.MIND_MAPS, JSON.stringify(filteredMaps));
  },

  // Chat history management
  getChatHistory: (userId, mindMapId = null) => {
    const chats = window.localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    const allChats = chats ? JSON.parse(chats) : [];
    let filteredChats = allChats.filter(chat => chat.user_id === userId);
    
    if (mindMapId) {
      filteredChats = filteredChats.filter(chat => chat.mind_map_id === mindMapId);
    }
    
    return filteredChats.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  },

  saveChatMessage: (message) => {
    const chats = window.localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    const allChats = chats ? JSON.parse(chats) : [];
    
    const newMessage = {
      ...message,
      id: Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    
    allChats.push(newMessage);
    window.localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(allChats));
    return newMessage;
  },

  // File management (simplified)
  saveFile: (file, userId) => {
    const files = window.localStorage.getItem(STORAGE_KEYS.FILES);
    const allFiles = files ? JSON.parse(files) : [];
    
    const fileData = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      user_id: userId,
      created_at: new Date().toISOString(),
      // Store file content as base64 (for small files only)
      content: null
    };
    
    // For text files, store content
    if (file.type === 'text/plain' || file.type === 'text/markdown') {
      const reader = new FileReader();
      return new Promise((resolve) => {
        reader.onload = (e) => {
          fileData.content = e.target.result;
          allFiles.push(fileData);
          window.localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(allFiles));
          resolve(fileData);
        };
        reader.readAsText(file);
      });
    } else {
      allFiles.push(fileData);
      window.localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(allFiles));
      return Promise.resolve(fileData);
    }
  },

  getFiles: (userId) => {
    const files = window.localStorage.getItem(STORAGE_KEYS.FILES);
    const allFiles = files ? JSON.parse(files) : [];
    return allFiles.filter(file => file.user_id === userId);
  },

  // Clear all data (for testing)
  clearAllData: () => {
    Object.values(STORAGE_KEYS).forEach(key => {
      window.localStorage.removeItem(key);
    });
  }
}; 