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
    <div className="h-screen flex bg-white dark:bg-slate-950">
      <Sidebar
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
        selectedChat={selectedChat}
        setSelectedChat={setSelectedChat}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
      />
      <ChatInterface
        selectedChat={selectedChat}
        selectedModel={selectedModel}
        onUpdateChat={handleUpdateChat}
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