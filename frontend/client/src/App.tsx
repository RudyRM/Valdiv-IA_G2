import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/home/Home';
import Chat from './pages/chat/Chat';
import User from './pages/user/User';
import Register from './pages/register/Register';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/user" element={<User />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
};

export default App;