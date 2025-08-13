import React, { useState, useEffect } from 'react';
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import { Toaster } from './components/ui/toaster';
import { mockModels } from './data/mockData';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MainApp = () => {
  const [selectedProject, setSelectedProject] = useState('project-1');
  const [selectedChat, setSelectedChat] = useState('chat-1');
  const [selectedModel, setSelectedModel] = useState(mockModels[0]);
  const [chats, setChats] = useState({});
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Settings states
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  
  const [fontSize, setFontSize] = useState(() => {
    const saved = localStorage.getItem('fontSize');
    return saved ? parseInt(saved) : 16;
  });
  
  const [ttsEnabled, setTtsEnabled] = useState(() => {
    const saved = localStorage.getItem('ttsEnabled');
    return saved ? JSON.parse(saved) : false;
  });
  
  const [ttsSettings, setTtsSettings] = useState(() => {
    const saved = localStorage.getItem('ttsSettings');
    return saved ? JSON.parse(saved) : {
      rate: 1.0,
      pitch: 1.0,
      volume: 0.8
    };
  });

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('fontSize', fontSize.toString());
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('ttsEnabled', JSON.stringify(ttsEnabled));
  }, [ttsEnabled]);

  useEffect(() => {
    localStorage.setItem('ttsSettings', JSON.stringify(ttsSettings));
  }, [ttsSettings]);

  // Test backend connection on load
  useEffect(() => {
    const testBackend = async () => {
      try {
        const response = await fetch(`${API}/`);
        const data = await response.json();
        console.log('Backend connected:', data.message);
      } catch (error) {
        console.error('Backend connection failed:', error);
      }
    };

    testBackend();
  }, []);

  const handleUpdateChat = (chatId, newMessages) => {
    setChats(prev => ({
      ...prev,
      [chatId]: newMessages
    }));
  };

  return (
    <div className="h-screen flex bg-white dark:bg-slate-950 transition-colors duration-200">
      <Sidebar
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
        selectedChat={selectedChat}
        setSelectedChat={setSelectedChat}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />
      <ChatInterface
        selectedChat={selectedChat}
        selectedModel={selectedModel}
        onUpdateChat={handleUpdateChat}
        isCollapsed={isCollapsed}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        fontSize={fontSize}
        setFontSize={setFontSize}
        ttsEnabled={ttsEnabled}
        setTtsEnabled={setTtsEnabled}
        ttsSettings={ttsSettings}
        setTtsSettings={setTtsSettings}
      />
      <Toaster />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainApp />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;