import { useState, useEffect, useRef } from 'react';
import { SparklesIcon, ClipboardIcon } from '@heroicons/react/24/outline';
import { fetchAIResponse } from '../api/wikipedia';
import Footer from '../layouts/Footer';

export default function AIChat() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const handleSubmit = async () => {
    if (!query.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage = { role: 'user', text: query, time: timestamp };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const res = await fetchAIResponse(query);
      const aiMessage = {
        role: 'ai',
        summary: res.data.summary,
        followUps: res.data.followUps,
        source: res.data.sources?.[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          summary: 'Something went wrong. Try again.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      console.error('AI fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async (followUpText) => {
  if (!followUpText.trim()) return;

  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const userMessage = { role: 'user', text: followUpText, time: timestamp };
  setMessages(prev => [...prev, userMessage]);
  setLoading(true);

  try {
    const res = await fetchAIResponse(followUpText);
    const aiMessage = {
      role: 'ai',
      summary: res.data.summary,
      followUps: res.data.followUps,
      source: res.data.sources?.[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, aiMessage]);
  } catch (err) {
    setMessages(prev => [
      ...prev,
      {
        role: 'ai',
        summary: 'Something went wrong. Try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    console.error('Follow-up fetch error:', err);
  } finally {
    setLoading(false);
  }
};

  const copyToClipboard = (msg) => {
    let content = msg.summary;
    if (msg.source) {
      content += `\n\nSource: ${msg.source}`;
    }

    navigator.clipboard.writeText(content)
      .then(() => alert('Copied to clipboard!'))
      .catch((err) => console.error('Clipboard error:', err));
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-indigo-50 via-purple-100 to-blue-200">
      {/* Chat Container */}
      <div className="flex-1 p-4 sm:p-6">
        <div className="max-w-3xl w-full mx-auto bg-white rounded-xl shadow-2xl p-4 sm:p-6 flex flex-col h-full">
          <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
            <SparklesIcon className="h-6 w-6 text-indigo-500" />
            Infopedia AI Chat
          </h2>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`relative max-w-[80%] p-4 rounded-2xl shadow-md transition-all duration-300 ${
                    msg.role === 'user'
                      ? 'bg-indigo-500 text-white rounded-br-none'
                      : 'bg-white/70 backdrop-blur-md text-gray-800 border border-gray-200 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.role === 'user' ? msg.text : msg.summary}</p>

                  {/* Copy Button for AI */}
                  {msg.role === 'ai' && (
                    <button
                      onClick={() => copyToClipboard(msg)}
                      className="absolute top-2 right-2 text-gray-500 hover:text-indigo-600 transition"
                      title="Copy response and source"
                    >
                      <ClipboardIcon className="h-4 w-4" />
                    </button>
                  )}

                  {/* Follow-Up Suggestions */}
                    {msg.role === 'ai' && msg.followUps?.length > 0 && (
                      <div className="mt-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-2" aria-label="Follow-Up Suggestions">
                          Explore More
                        </h3>
                        <div className="flex flex-col space-y-2">
                          {msg.followUps.map((item, i) => (
                            <button
                              key={i}
                              className="text-xs text-left px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-800 transition duration-150 ease-in-out"
                              onClick={() => handleFollowUp(item)} // You can define this function to trigger a new query
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Source Link */}
                  {msg.role === 'ai' && msg.source && (
                    <div className="mt-3">
                      <h3 className="text-xs font-semibold text-gray-600">Source</h3>
                      <a
                        href={msg.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline text-xs"
                      >
                        {msg.source}
                      </a>
                    </div>
                  )}

                  {/* Timestamp */}
                  <span
                    className={`absolute bottom-1 right-3 text-[10px] font-mono tracking-wide ${
                      msg.role === 'user' ? 'text-white/80' : 'text-gray-600'
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Typing Indicator */}
          {loading && (
            <div className="text-sm text-gray-500 italic animate-pulse mt-2">
              Infopedia is thinking...
            </div>
          )}

          {/* Input Area */}
          <div className="sticky bottom-0 bg-white/80 backdrop-blur-md mt-4 flex gap-2 items-center border-t pt-4 px-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSubmit();
                }
              }}
              placeholder="Ask something like 'How did colonial education affect Igbo identity?'"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-full bg-white/90 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              aria-label="Chat input"
            />
            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 ease-in-out flex items-center gap-2 shadow-md ${
                loading ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {loading ? 'Thinking...' : 'Send'}
            </button>
          </div>
        </div>
      </div>

      {/* Footer stays at the bottom */}
      <Footer />
    </div>
  );
}