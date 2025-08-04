import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Brain, 
  Upload, 
  MessageSquare, 
  Zap, 
  Shield, 
  Smartphone,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: <Upload className="h-8 w-8" />,
      title: 'Upload & Process',
      description: 'Upload your lecture notes, textbooks, or PDFs and let AI transform them into interactive mind maps.'
    },
    {
      icon: <Brain className="h-8 w-8" />,
      title: 'Interactive Mind Maps',
      description: 'Explore concepts through clickable nodes that reveal subtopics, summaries, and detailed explanations.'
    },
    {
      icon: <MessageSquare className="h-8 w-8" />,
      title: 'AI Tutor',
      description: 'Ask questions in natural language and get context-specific answers based on your uploaded materials.'
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: 'Smart Learning',
      description: 'AI-powered content analysis identifies key concepts and relationships for optimal study organization.'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Secure & Private',
      description: 'Your study materials are securely stored and protected with enterprise-grade security.'
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: 'Cross-Platform',
      description: 'Access your mind maps and study sessions from any device, anywhere, anytime.'
    }
  ];

  const benefits = [
    'Transform dense notes into visual learning maps',
    'Get instant answers to study questions',
    'Organize complex topics with AI assistance',
    'Study more efficiently with interactive content',
    'Access your materials from any device',
    'Secure cloud storage for all your content'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="bg-white p-4 rounded-full shadow-lg">
                <Brain className="h-12 w-12 text-primary-600" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Transform Your Study Materials into
              <span className="text-gradient block"> Interactive Mind Maps</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Upload your lecture notes, textbooks, or PDFs and let AI create interactive mind maps. 
              Ask questions, explore concepts, and study smarter with our AI-powered tutor.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="btn-secondary text-lg px-8 py-3"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Study Smarter
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our AI-powered platform helps you organize, understand, and retain information more effectively.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card hover:shadow-lg transition-shadow duration-300">
                <div className="text-primary-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Why Students Choose MindMap Chat
              </h2>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-soft p-8">
              <div className="text-center">
                <Brain className="h-16 w-16 text-primary-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Study Smarter?</h3>
                <p className="text-gray-600 mb-6">
                  Join thousands of students who are already using MindMap Chat to improve their learning experience.
                </p>
                <Link
                  to="/signup"
                  className="btn-primary w-full"
                >
                  Start Your Free Trial
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Brain className="h-8 w-8 text-primary-400" />
            </div>
            <p className="text-gray-400">
              © 2024 MindMap Chat. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home; 