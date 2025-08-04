import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLocalAuth } from '../contexts/LocalAuthContext';
import { localStorage } from '../lib/localStorage';
import ForceGraph2D from 'react-force-graph-2d';
import { 
  MessageSquare, 
  Send, 
  X, 
  ChevronLeft,
  Brain,
  FileText,
  Calendar,
  RefreshCw,
  Maximize2,
  Minimize2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MindMapViewLocal = () => {
  const { id } = useParams();
  const { user } = useLocalAuth();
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
  
  const messagesEndRef = useRef(null);

  const fetchMindMap = useCallback(async () => {
    try {
      const mindMaps = localStorage.getMindMaps(user.id);
      const data = mindMaps.find(map => map.id === id);
      
      if (!data) {
        setError('Mind map not found');
        setLoading(false);
        return;
      }
      
      setMindMap(data);
      generateGraphData(data.mind_map_data);
    } catch (error) {
      console.error('Error fetching mind map:', error);
      setError('Failed to load mind map. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  const fetchChatHistory = useCallback(async () => {
    try {
      const data = localStorage.getChatHistory(user.id, id);
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching chat history:', error);
    }
  }, [id, user?.id]);

  useEffect(() => {
    if (id && user) {
      fetchMindMap();
      fetchChatHistory();
    }
  }, [id, user, fetchMindMap, fetchChatHistory]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateGraphData = (mindMapData) => {
    const nodes = [];
    const links = [];
    
    const processNode = (node, parentId = null) => {
      nodes.push({
        id: node.id,
        label: node.label,
        group: parentId ? 'child' : 'root',
        content: node.content || '',
        children: node.children || []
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

  const generateNodeSummary = (node) => {
    // Generate a summary based on the actual uploaded content
    let summary = '';
    
    if (mindMap && mindMap.content) {
      const fullContent = mindMap.content.toLowerCase();
      const nodeLabel = node.label.toLowerCase();
      
      // Find sentences in the content that contain the node label
      const sentences = fullContent.split(/[.!?]+/).filter(sentence => 
        sentence.trim().length > 10 && sentence.includes(nodeLabel)
      );
      
      if (sentences.length > 0) {
        // Take the first 2-3 relevant sentences
        const relevantSentences = sentences.slice(0, 3);
        summary = relevantSentences.map(s => s.trim()).join('. ') + '.';
        
        // Limit to 300 characters
        if (summary.length > 300) {
          summary = summary.substring(0, 300) + '...';
        }
      } else {
        // If no direct match, look for related content
        const words = nodeLabel.split(' ');
        const relatedSentences = fullContent.split(/[.!?]+/).filter(sentence => 
          sentence.trim().length > 10 && 
          words.some(word => sentence.includes(word))
        );
        
        if (relatedSentences.length > 0) {
          summary = relatedSentences.slice(0, 2).map(s => s.trim()).join('. ') + '.';
          if (summary.length > 300) {
            summary = summary.substring(0, 300) + '...';
          }
        }
      }
    }
    
    // Fallback if no content found
    if (!summary) {
      if (node.children && node.children.length > 0) {
        const childLabels = node.children.map(child => child.label).join(', ');
        summary = `This topic covers: ${childLabels}`;
      } else {
        summary = `Information about ${node.label} from the uploaded document.`;
      }
    }
    
    return summary;
  };

  const generateKeyPoints = (node) => {
    const keyPoints = [];
    
    if (mindMap && mindMap.content) {
      const fullContent = mindMap.content.toLowerCase();
      const nodeLabel = node.label.toLowerCase();
      
      // Find sentences containing the node label
      const sentences = fullContent.split(/[.!?]+/).filter(sentence => 
        sentence.trim().length > 15 && sentence.includes(nodeLabel)
      );
      
      // Extract key points from relevant sentences
      sentences.slice(0, 3).forEach(sentence => {
        const cleanSentence = sentence.trim();
        if (cleanSentence.length > 10) {
          keyPoints.push(cleanSentence);
        }
      });
      
      // If we have children, add them as key points
      if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
          keyPoints.push(`• ${child.label}`);
        });
      }
    }
    
    // If no key points found from content, create some based on the label
    if (keyPoints.length === 0) {
      if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
          keyPoints.push(`• ${child.label}`);
        });
      } else {
        keyPoints.push(`• ${node.label} is discussed in the uploaded document`);
        keyPoints.push(`• Key information about ${node.label}`);
        keyPoints.push(`• Important concepts related to ${node.label}`);
      }
    }
    
    return keyPoints.slice(0, 5); // Limit to 5 key points
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    const userMessage = {
      question: newMessage,
      answer: null,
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

      // Save to local storage
      localStorage.saveChatMessage(aiMessage);

      setMessages(prev => prev.map(msg => 
        msg.question === newMessage ? aiMessage : msg
      ));

    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.map(msg => 
        msg.question === newMessage 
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
        {/* Mind Map - Made much larger */}
        <div className="flex-1 relative bg-gray-50">
          <ForceGraph2D
            ref={setGraphRef}
            graphData={graphData}
            nodeLabel="label"
            nodeColor={node => node.group === 'root' ? '#3b82f6' : '#64748b'}
            nodeRelSize={12}
            linkColor={() => '#cbd5e1'}
            linkWidth={3}
            onNodeClick={handleNodeClick}
            cooldownTicks={100}
            d3VelocityDecay={0.3}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const label = node.label;
              const fontSize = Math.max(16, 20/globalScale);
              ctx.font = `bold ${fontSize}px Inter`;
              const textWidth = ctx.measureText(label).width;
              const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.4);

              // Draw background with better contrast
              ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
              ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, ...bckgDimensions);

              // Draw border
              ctx.strokeStyle = node.group === 'root' ? '#1e40af' : '#475569';
              ctx.lineWidth = 2;
              ctx.strokeRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, ...bckgDimensions);

              // Draw text
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = node.group === 'root' ? '#1e40af' : '#475569';
              ctx.fillText(label, node.x, node.y);
            }}
            width={window.innerWidth - (selectedNode ? 320 : 0) - (chatOpen ? 384 : 0)}
            height={window.innerHeight - 120}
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
              <h4 className="font-medium text-gray-900 mb-3 text-lg">{selectedNode.label}</h4>
              
              {/* Summary Section */}
              <div className="mb-4">
                <h5 className="font-medium text-gray-700 mb-2">Summary</h5>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {generateNodeSummary(selectedNode)}
                </p>
              </div>
              
              {/* Key Points Section */}
              <div className="mb-4">
                <h5 className="font-medium text-gray-700 mb-2">Key Points</h5>
                <ul className="space-y-1">
                  {generateKeyPoints(selectedNode).map((point, index) => (
                    <li key={index} className="text-gray-600 text-sm flex items-start">
                      <span className="text-primary-600 mr-2">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Related Topics */}
              {selectedNode.children && selectedNode.children.length > 0 && (
                <div className="mb-4">
                  <h5 className="font-medium text-gray-700 mb-2">Related Topics</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.children.map((child, index) => (
                      <span 
                        key={index}
                        className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full"
                      >
                        {child.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-gray-500 text-xs">
                  Click on the chat button to ask questions about this topic.
                </p>
              </div>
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
                messages.map((message, index) => (
                  <div key={index} className="space-y-2">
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

export default MindMapViewLocal; 