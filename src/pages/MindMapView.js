import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, TABLES } from '../lib/supabase';
import ForceGraph2D from 'react-force-graph-2d';
import { 
  MessageSquare, 
  Send, 
  X, 
  ChevronLeft,
  Brain,
  FileText,
  Calendar,
  User,
  RefreshCw,
  Maximize2,
  Minimize2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MindMapView = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [mindMap, setMindMap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [graphRef, setGraphRef] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  
  const chatEndRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (id && user) {
      fetchMindMap();
      fetchChatHistory();
    }
  }, [id, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMindMap = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.MIND_MAPS)
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      
      setMindMap(data);
      generateGraphData(data.mind_map_data);
    } catch (error) {
      console.error('Error fetching mind map:', error);
      setError('Failed to load mind map. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.CHAT_HISTORY)
        .select('*')
        .eq('mind_map_id', id)
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching chat history:', error);
    }
  };

  const generateGraphData = (mindMapData) => {
    const nodes = [];
    const links = [];
    
    const processNode = (node, parentId = null) => {
      nodes.push({
        id: node.id,
        label: node.label,
        group: parentId ? 'child' : 'root'
      });
      
      if (parentId) {
        links.push({
          source: parentId,
          target: node.id
        });
      }
      
      if (node.children) {
        node.children.forEach(child => processNode(child, node.id));
      }
    };
    
    if (mindMapData && mindMapData.nodes) {
      mindMapData.nodes.forEach(node => processNode(node));
    }
    
    setGraphData({ nodes, links });
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    const userMessage = {
      id: Date.now(),
      question: newMessage,
      answer: null,
      created_at: new Date().toISOString(),
      user_id: user.id,
      mind_map_id: id
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setSending(true);

    try {
      // Generate AI response (mock for now)
      const aiResponse = await generateAIResponse(newMessage, mindMap.content);
      
      const aiMessage = {
        ...userMessage,
        answer: aiResponse
      };

      // Save to database
      const { error } = await supabase
        .from(TABLES.CHAT_HISTORY)
        .insert({
          user_id: user.id,
          mind_map_id: id,
          question: newMessage,
          answer: aiResponse
        });

      if (error) throw error;

      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? aiMessage : msg
      ));

    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id 
          ? { ...msg, answer: 'Sorry, I encountered an error. Please try again.' }
          : msg
      ));
    } finally {
      setSending(false);
    }
  };

  const generateAIResponse = async (question, content) => {
    // This is where you would integrate with OpenAI or another AI service
    // For now, we'll return a mock response
    return new Promise((resolve) => {
      setTimeout(() => {
        const responses = [
          `Based on the content, ${question.toLowerCase()} can be explained as follows...`,
          `The content shows that ${question.toLowerCase()} is related to several key concepts...`,
          `To answer your question about ${question.toLowerCase()}, the material indicates...`,
          `According to the study materials, ${question.toLowerCase()} involves...`
        ];
        resolve(responses[Math.floor(Math.random() * responses.length)]);
      }, 1000);
    });
  };

  const handleZoomIn = () => {
    if (graphRef) {
      graphRef.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (graphRef) {
      graphRef.zoomOut();
    }
  };

  const handleResetView = () => {
    if (graphRef) {
      graphRef.zoomToFit();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error}</div>
          <Link to="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!mindMap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 mb-4">Mind map not found</div>
          <Link to="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="text-gray-400 hover:text-gray-600">
              <ChevronLeft className="h-6 w-6" />
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{mindMap.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <FileText className="h-4 w-4" />
                  <span>{mindMap.file_name}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(mindMap.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleResetView}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              title="Reset view"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
            <button
              onClick={handleZoomIn}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              title="Zoom in"
            >
              <Maximize2 className="h-5 w-5" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              title="Zoom out"
            >
              <Minimize2 className="h-5 w-5" />
            </button>
            <button
              onClick={() => setChatOpen(!chatOpen)}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                chatOpen 
                  ? 'bg-primary-100 text-primary-600' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
              title="AI Tutor Chat"
            >
              <MessageSquare className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Mind Map */}
        <div className="flex-1 relative">
          <ForceGraph2D
            ref={setGraphRef}
            graphData={graphData}
            nodeLabel="label"
            nodeColor={node => node.group === 'root' ? '#3b82f6' : '#64748b'}
            nodeRelSize={8}
            linkColor={() => '#cbd5e1'}
            linkWidth={2}
            onNodeClick={handleNodeClick}
            cooldownTicks={100}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const label = node.label;
              const fontSize = 12/globalScale;
              ctx.font = `${fontSize}px Inter`;
              const textWidth = ctx.measureText(label).width;
              const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2);

              ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
              ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, ...bckgDimensions);

              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = node.group === 'root' ? '#1e40af' : '#475569';
              ctx.fillText(label, node.x, node.y);
            }}
          />
        </div>

        {/* Selected Node Info */}
        {selectedNode && (
          <div className="w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Node Details</h3>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">{selectedNode.label}</h4>
              <p className="text-gray-600 text-sm">
                This node represents a key concept from your study materials. 
                Click on the chat button to ask questions about this topic.
              </p>
            </div>
          </div>
        )}

        {/* Chat Panel */}
        {chatOpen && (
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Brain className="h-5 w-5 text-primary-600" />
                  <h3 className="font-semibold text-gray-900">AI Tutor</h3>
                </div>
                <button
                  onClick={() => setChatOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Ask questions about your study materials
              </p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2" />
                  <p>Start a conversation with your AI tutor</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className="space-y-2">
                    <div className="chat-message user">
                      <p className="text-sm">{message.question}</p>
                    </div>
                    {message.answer && (
                      <div className="chat-message ai">
                        <p className="text-sm">{message.answer}</p>
                      </div>
                    )}
                    {!message.answer && sending && (
                      <div className="chat-message ai">
                        <div className="flex items-center space-x-2">
                          <LoadingSpinner size="sm" />
                          <span className="text-sm">Thinking...</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200">
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ask a question..."
                  className="flex-1 input-field"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="btn-primary p-2 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MindMapView; 