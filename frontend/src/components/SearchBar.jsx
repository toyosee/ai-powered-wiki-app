import { useState } from 'react';
import { MagnifyingGlassIcon, MicrophoneIcon } from '@heroicons/react/24/outline';

function SearchBar({ onSearch }) {
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);

  const handleSearch = () => {
    if (input.trim()) onSearch(input);
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support speech recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      onSearch(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setListening(false);
    };

    recognition.start();
  };

  return (
    <div className="flex flex-wrap gap-2 mb-4 items-center justify-center">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        placeholder="Search Wikipedia..."
        className="flex-grow min-w-[200px] sm:min-w-[300px] border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400"
      />
      <button
        onClick={handleSearch}
        className="bg-blue-500 text-white px-4 py-2 text-sm sm:text-base rounded-lg flex items-center gap-1"
      >
        <MagnifyingGlassIcon className="h-5 w-5" />
        Search
      </button>
      <button
        onClick={handleVoiceSearch}
        className={`px-4 py-2 text-sm sm:text-base rounded-lg flex items-center gap-1 ${
          listening ? 'bg-purple-300' : 'bg-purple-600'
        } text-white`}
      >
        <MicrophoneIcon className="h-5 w-5" />
        {listening ? 'Listening...' : 'Voice'}
      </button>

      {/* Waveform Animation */}
      {listening && (
        <div className="flex justify-center items-center w-full mt-2">
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-4 bg-purple-500 animate-pulse"
                style={{ animationDelay: `${i * 0.2}s` }}
              ></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchBar;