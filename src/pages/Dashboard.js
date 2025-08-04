import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, TABLES } from '../lib/supabase';
import { 
  Plus, 
  Brain, 
  MessageSquare, 
  Calendar, 
  FileText,
  Trash2,
  Edit3,
  Eye,
  Clock
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [mindMaps, setMindMaps] = useState([]);
  const [recentChats, setRecentChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (user) {
      fetchMindMaps();
      fetchRecentChats();
    }
  }, [user]);

  const fetchMindMaps = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.MIND_MAPS)
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMindMaps(data || []);
    } catch (error) {
      console.error('Error fetching mind maps:', error);
    }
  };

  const fetchRecentChats = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.CHAT_HISTORY)
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setRecentChats(data || []);
    } catch (error) {
      console.error('Error fetching recent chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMindMap = async (id) => {
    if (!confirm('Are you sure you want to delete this mind map? This action cannot be undone.')) {
      return;
    }

    setDeleting(id);
    try {
      const { error } = await supabase
        .from(TABLES.MIND_MAPS)
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setMindMaps(mindMaps.filter(map => map.id !== id));
    } catch (error) {
      console.error('Error deleting mind map:', error);
      alert('Failed to delete mind map. Please try again.');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's an overview of your study materials.</p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <Link
          to="/upload"
          className="inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
        >
          <Plus className="h-5 w-5" />
          <span>Create New Mind Map</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Mind Maps Section */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <Brain className="h-5 w-5 text-primary-600" />
                <span>Your Mind Maps</span>
              </h2>
              <span className="text-sm text-gray-500">{mindMaps.length} total</span>
            </div>

            {mindMaps.length === 0 ? (
              <div className="text-center py-12">
                <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No mind maps yet</h3>
                <p className="text-gray-600 mb-4">Upload your first document to create an interactive mind map.</p>
                <Link
                  to="/upload"
                  className="btn-primary"
                >
                  Get Started
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {mindMaps.map((mindMap) => (
                  <div
                    key={mindMap.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-1">{mindMap.title}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(mindMap.created_at)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <FileText className="h-4 w-4" />
                            <span>{mindMap.file_name || 'Untitled'}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/mindmap/${mindMap.id}`}
                          className="p-2 text-gray-400 hover:text-primary-600 transition-colors duration-200"
                          title="View mind map"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteMindMap(mindMap.id)}
                          disabled={deleting === mindMap.id}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors duration-200 disabled:opacity-50"
                          title="Delete mind map"
                        >
                          {deleting === mindMap.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-primary-600" />
                <span>Recent Chats</span>
              </h2>
            </div>

            {recentChats.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No recent conversations</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentChats.map((chat) => (
                  <div
                    key={chat.id}
                    className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <p className="text-sm text-gray-900 mb-2 line-clamp-2">
                      {chat.question}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(chat.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Mind Maps</span>
                <span className="font-semibold text-gray-900">{mindMaps.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Recent Chats</span>
                <span className="font-semibold text-gray-900">{recentChats.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Last Activity</span>
                <span className="font-semibold text-gray-900">
                  {recentChats.length > 0 ? formatDate(recentChats[0].created_at) : 'Never'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 