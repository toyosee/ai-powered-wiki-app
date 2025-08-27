import { Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import AIChat from './components/AIChat.jsx';

export default function AppWrapper() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/ai-chat" element={<AIChat />} />
    </Routes>
  );
}