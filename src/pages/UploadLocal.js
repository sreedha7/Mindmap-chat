import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { useLocalAuth } from '../contexts/LocalAuthContext';
import { localStorage } from '../lib/localStorage';
import { 
  Upload, 
  FileText, 
  X, 
  AlertCircle,
  Brain,
  CheckCircle2,
  Loader2
} from 'lucide-react';

const UploadLocal = () => {
  const { user } = useLocalAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [textContent, setTextContent] = useState('');
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type
    }));
    setFiles(prev => [...prev, ...newFiles]);
    setError('');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const extractTextFromFile = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (file.type === 'application/pdf') {
          // For PDF files, we'll need to use a PDF parsing library
          // For now, we'll return a placeholder
          resolve('PDF content extraction will be implemented with a PDF parsing library.');
        } else {
          resolve(e.target.result);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const generateMindMap = async (content, fileName) => {
    // This is where you would integrate with your AI service (OpenAI, etc.)
    // For now, we'll create a more realistic mind map structure based on actual content
    
    // Extract key topics from content (improved keyword extraction)
    const words = content.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !['this', 'that', 'with', 'from', 'they', 'have', 'will', 'been', 'were', 'said', 'each', 'which', 'their', 'time', 'would', 'there', 'could', 'other', 'about', 'many', 'then', 'them', 'these', 'some', 'what', 'into', 'more', 'very', 'when', 'just', 'only', 'know', 'take', 'than', 'first', 'been', 'over', 'think', 'also', 'your', 'work', 'well', 'even', 'want', 'because', 'such', 'give', 'most'].includes(word));
    
    const wordFreq = {};
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    
    const topWords = Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 15)
      .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
    
    // Extract sentences to find main topics
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    // Find main topics by looking for sentences that contain frequent words
    const mainTopics = [];
    const usedWords = new Set();
    
    topWords.slice(0, 5).forEach((word, index) => {
      if (usedWords.has(word.toLowerCase())) return;
      
      // Find sentences that contain this word
      const relevantSentences = sentences.filter(sentence => 
        sentence.toLowerCase().includes(word.toLowerCase())
      );
      
      if (relevantSentences.length > 0) {
        usedWords.add(word.toLowerCase());
        
        // Create a more descriptive label
        let label = word;
        if (relevantSentences[0].length > 50) {
          // Try to extract a better phrase from the sentence
          const sentence = relevantSentences[0];
          const wordIndex = sentence.toLowerCase().indexOf(word.toLowerCase());
          const start = Math.max(0, wordIndex - 20);
          const end = Math.min(sentence.length, wordIndex + word.length + 20);
          const phrase = sentence.substring(start, end).trim();
          if (phrase.length > word.length + 5) {
            label = phrase;
          }
        }
        
        mainTopics.push({
          id: `main-${index + 1}`,
          label: label,
          children: []
        });
      }
    });
    
    // Add subtopics based on content analysis
    mainTopics.forEach((mainTopic, mainIndex) => {
      const mainWord = mainTopic.label.toLowerCase();
      const relevantSentences = sentences.filter(sentence => 
        sentence.toLowerCase().includes(mainWord)
      );
      
      // Extract subtopics from relevant sentences
      const subtopics = [];
      const subtopicWords = topWords.slice(mainIndex * 2 + 5, mainIndex * 2 + 8);
      
      subtopicWords.forEach((word, subIndex) => {
        if (usedWords.has(word.toLowerCase())) return;
        
        const subSentences = relevantSentences.filter(sentence => 
          sentence.toLowerCase().includes(word.toLowerCase())
        );
        
        if (subSentences.length > 0) {
          usedWords.add(word.toLowerCase());
          subtopics.push({
            id: `${mainTopic.id}-sub-${subIndex + 1}`,
            label: word,
            children: []
          });
        }
      });
      
      // If no subtopics found, create some based on content
      if (subtopics.length === 0) {
        const remainingWords = topWords.filter(word => !usedWords.has(word.toLowerCase()));
        remainingWords.slice(0, 3).forEach((word, subIndex) => {
          subtopics.push({
            id: `${mainTopic.id}-sub-${subIndex + 1}`,
            label: word,
            children: []
          });
        });
      }
      
      mainTopic.children = subtopics;
    });
    
    // If no main topics were created, create a default structure based on content
    if (mainTopics.length === 0) {
      const firstSentence = sentences[0] || 'Key Concepts';
      const words = firstSentence.split(' ').slice(0, 3).join(' ');
      
      mainTopics.push({
        id: 'main-1',
        label: words.length > 10 ? words : 'Key Concepts',
        children: [
          {
            id: 'main-1-sub-1',
            label: 'Important Points',
            children: []
          },
          {
            id: 'main-1-sub-2',
            label: 'Main Ideas',
            children: []
          }
        ]
      });
    }
    
    const mockMindMap = {
      id: Math.random().toString(36).substr(2, 9),
      title: title || fileName,
      nodes: mainTopics,
      content: content
    };

    return mockMindMap;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUploading(true);
    setProcessing(true);

    try {
      let content = textContent;
      let fileName = 'Text Input';

      // Process uploaded files
      if (files.length > 0) {
        const fileContents = await Promise.all(
          files.map(async (fileObj) => {
            const text = await extractTextFromFile(fileObj.file);
            return { text, fileName: fileObj.name };
          })
        );

        content = fileContents.map(fc => `File: ${fc.fileName}\n\n${fc.text}`).join('\n\n');
        fileName = files[0].name;
      }

      if (!content.trim()) {
        throw new Error('Please provide some content to process');
      }

      // Save files to local storage
      const uploadedFiles = [];
      for (const fileObj of files) {
        const fileData = await localStorage.saveFile(fileObj.file, user.id);
        uploadedFiles.push({ path: fileData.id, name: fileObj.name });
      }

      // Generate mind map
      const mindMap = await generateMindMap(content, fileName);

      // Save mind map to local storage
      const mindMapData = localStorage.saveMindMap({
        user_id: user.id,
        title: title || fileName,
        file_name: fileName,
        content: content,
        mind_map_data: mindMap,
        file_paths: uploadedFiles
      });

      // Navigate to the mind map view
      navigate(`/mindmap/${mindMapData.id}`);

    } catch (error) {
      console.error('Error processing upload:', error);
      setError(error.message || 'Failed to process upload. Please try again.');
    } finally {
      setUploading(false);
      setProcessing(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Mind Map</h1>
        <p className="text-gray-600">
          Upload your study materials or paste text content to generate an interactive mind map.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Title Input */}
        <div className="card">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Mind Map Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
            placeholder="Enter a title for your mind map (optional)"
          />
        </div>

        {/* File Upload */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Files</h2>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-200 ${
              isDragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            {isDragActive ? (
              <p className="text-primary-600">Drop the files here...</p>
            ) : (
              <div>
                <p className="text-gray-600 mb-2">
                  Drag and drop files here, or click to select files
                </p>
                <p className="text-sm text-gray-500">
                  Supports PDF, TXT, and MD files up to 10MB
                </p>
              </div>
            )}
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Selected Files</h3>
              <div className="space-y-2">
                {files.map((fileObj) => (
                  <div
                    key={fileObj.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{fileObj.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(fileObj.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(fileObj.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Text Input */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Or Paste Text Content</h2>
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            className="input-field h-48 resize-none"
            placeholder="Paste your lecture notes, textbook content, or any text you want to convert into a mind map..."
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={uploading || processing || (files.length === 0 && !textContent.trim())}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading || processing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>{processing ? 'Generating Mind Map...' : 'Uploading...'}</span>
              </>
            ) : (
              <>
                <Brain className="h-5 w-5" />
                <span>Generate Mind Map</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Bar */}
        {(uploading || processing) && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}
      </form>

      {/* Instructions */}
      <div className="mt-8 card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">How it works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-3 w-12 h-12 flex items-center justify-center mx-auto mb-3">
              <span className="text-primary-600 font-bold">1</span>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Upload Content</h4>
            <p className="text-sm text-gray-600">
              Upload PDF files, text documents, or paste your notes directly.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-3 w-12 h-12 flex items-center justify-center mx-auto mb-3">
              <span className="text-primary-600 font-bold">2</span>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">AI Processing</h4>
            <p className="text-sm text-gray-600">
              Our AI analyzes your content and identifies key concepts and relationships.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-3 w-12 h-12 flex items-center justify-center mx-auto mb-3">
              <span className="text-primary-600 font-bold">3</span>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Interactive Mind Map</h4>
            <p className="text-sm text-gray-600">
              Explore your content through an interactive mind map with AI tutor support.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadLocal; 