import { useState } from 'react';
import SearchBar from './components/SearchBar';
import SummaryCard from './components/SummaryCard';
import ImageDisplay from './components/ImageDisplay';
import BookList from './components/BookList';
import { SpeakerWaveIcon, StopIcon } from '@heroicons/react/24/outline';
import {
  fetchSummary,
  fetchSections,
  fetchImage,
  fetchDetails,
  fetchBooks,
  fetchCategory
} from './api/wikipedia';

import {
  BookOpenIcon,
  LinkIcon,
  DocumentTextIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import Footer from './layouts/Footer';

function App() {
  const [summary, setSummary] = useState('');
  const [sections, setSections] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [externalLinks, setExternalLinks] = useState([]);
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('Summary');
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [books, setBooks] = useState([]);

  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('searchHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const updateSearchHistory = (query) => {
    const updated = [query, ...searchHistory.filter(q => q !== query)].slice(0, 10);
    setSearchHistory(updated);
    localStorage.setItem('searchHistory', JSON.stringify(updated));
  };

  const clearSearchHistory = () => {
    localStorage.removeItem('searchHistory');
    setSearchHistory([]);
  };

  const handleSearch = async (query) => {
    setLoading(true);
    setSearchTerm(query);
    try {
      const [summaryRes, sectionsRes, imageRes, detailsRes] = await Promise.all([
        fetchSummary(query),
        fetchSections(query),
        fetchImage(query),
        fetchDetails(query)
      ]);
      const categoryRes = await fetchCategory(query);
      setCategory(categoryRes.data.category?.join(', ') || 'Uncategorized');
      const booksRes = await fetchBooks(query);
      setBooks(booksRes);

      setSummary(summaryRes.data.summary);
      setSections(sectionsRes.data.sections);
      setImageUrl(imageRes.data.image);
      setExternalLinks(detailsRes.data.external_links || []);
      setReferences(detailsRes.data.references || []);
      updateSearchHistory(query);
    } catch (error) {
      setSummary('No summary available or error occurred.', error);
      setSections([]);
      setImageUrl('');
      setExternalLinks([]);
      setReferences([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-100 to-blue-200 flex flex-col items-center p-4 sm:p-6">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-700 mb-6 mt-6 tracking-tight text-center">Infopedia</h1>
      <div className='flex-1 p-4 sm:p-6'>
      <div className="bg-white shadow-xl rounded-xl p-4 sm:p-6 w-full max-w-3xl">

        {searchHistory.length > 0 && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold text-gray-700">Recent Searches</h2>
              <button
                onClick={clearSearchHistory}
                className="text-sm text-red-500 hover:underline"
              >
                Clear History
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSearch(item)}
                  className="px-3 py-1 bg-gradient-to-r from-indigo-200 to-purple-200 rounded hover:from-indigo-300 hover:to-purple-300 text-sm text-gray-800"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        <SearchBar onSearch={handleSearch} />

        {loading ? (
          <p className="text-gray-500 italic mt-4 text-center">Loading...</p>
        ) : (
          <>
            {imageUrl && <ImageDisplay imageUrl={imageUrl} />}

            {/* Responsive Tab Buttons */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
              {[
                { label: 'Summary', icon: SparklesIcon },
                { label: 'Sections', icon: BookOpenIcon },
                { label: 'External Links', icon: LinkIcon },
                { label: 'References', icon: DocumentTextIcon },
                { label: 'Books', icon: BookOpenIcon }
              ].map(({ label, icon: TabIcon }) => (
                <button
                  key={label}
                  onClick={() => setActiveTab(label)}
                  className={`px-3 py-2 text-sm sm:text-base rounded-full flex items-center gap-2 transition-all duration-200 ${
                    activeTab === label
                      ? 'bg-gradient-to-r from-teal-500 to-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <TabIcon className="h-5 w-5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-6">
              {activeTab === 'Summary' && summary && (
                <div className="max-w-full bg-white rounded-xl shadow-lg p-6 border border-gray-200 animate-fade-in">
                  <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
                    <SparklesIcon className="h-7 w-7 text-indigo-500" />
                    Summary
                  </h2>

                  <div className="bg-gradient-to-br from-indigo-50 to-white p-4 rounded-lg shadow-sm border border-indigo-100">
                    <SummaryCard summary={summary} searchTerm={searchTerm} />
                  </div>

                  <div className="mt-4 text-sm text-gray-700">
                    <span className="font-semibold text-teal-700">Category:</span>{' '}
                    <span className="inline-block bg-teal-100 text-teal-800 px-2 py-1 rounded-full text-xs font-medium">
                      {category}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-4">
                    {/* Read Summary Button */}
                    <button
                      onClick={() => {
                        speechSynthesis.cancel();
                        const utterance = new SpeechSynthesisUtterance(summary);
                        utterance.lang = 'en-US';
                        utterance.voice = speechSynthesis.getVoices().find(v =>
                          v.name.includes('Female') ||
                          v.name.includes('Samantha') ||
                          v.name.includes('Google US English')
                        );
                        speechSynthesis.speak(utterance);
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 ease-in-out flex items-center gap-2 shadow-md"
                    >
                      <SpeakerWaveIcon className="h-5 w-5 text-white" />
                      Read
                    </button>

                    {/* Stop Speech Button */}
                    <button
                      onClick={() => speechSynthesis.cancel()}
                      className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full hover:from-red-600 hover:to-pink-600 transition-all duration-300 ease-in-out flex items-center gap-2 shadow-md"
                    >
                      <StopIcon className="h-5 w-5 text-white" />
                      Stop
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'Sections' && sections.length > 0 && (
                <div className="max-w-full bg-white rounded-xl shadow-lg p-6 border border-gray-200 animate-fade-in">
                  <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
                    <BookOpenIcon className="h-7 w-7 text-indigo-500" />
                    Sections
                  </h2>

                  <div className="space-y-4">
                    {sections.map((section, idx) => (
                      <div
                        key={idx}
                        className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 p-4 rounded-lg shadow-sm transition hover:shadow-md"
                      >
                        <h3 className="text-lg font-semibold text-indigo-600 mb-2">
                          {section.title}
                        </h3>
                        <p className="text-sm text-gray-700 break-words whitespace-normal">
                          {section.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'External Links' && externalLinks.length > 0 && (
                <div className="max-w-full bg-white rounded-xl shadow-lg p-6 border border-gray-200 animate-fade-in">
                  <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
                    <LinkIcon className="h-7 w-7 text-indigo-500" />
                    External Links
                  </h2>

                  <ul className="space-y-3">
                    {externalLinks.map((link, idx) => (
                      <li key={idx}>
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block bg-emerald-50 hover:bg-emerald-100 transition-colors duration-200 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-700 font-medium shadow-sm hover:shadow-md break-words"
                        >
                          🔗 {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                )}
                
              {activeTab === 'References' && references.length > 0 && (
                <div className="max-w-full bg-white rounded-xl shadow-lg p-6 border border-gray-200 animate-fade-in">
                  <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
                    <DocumentTextIcon className="h-7 w-7 text-indigo-500" />
                    References
                  </h2>

                  <ol className="list-decimal list-inside space-y-4">
                    {references.map((ref, idx) => (
                      <li
                        key={idx}
                        className="bg-gradient-to-br from-gray-50 to-white border border-gray-200 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 ease-in-out text-sm text-gray-800 break-words whitespace-normal"
                      >
                        {ref}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
                
                {activeTab === 'Books' && (
                  <div className="max-w-full bg-white rounded-xl shadow-lg p-6 border border-gray-200 animate-fade-in">
                    <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
                      <BookOpenIcon className="h-7 w-7 text-indigo-500" />
                      Books
                    </h2>

                    <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-lg p-4 shadow-sm">
                      <BookList query={searchTerm} />
                    </div>
                  </div>
                )}
            </div>

            <div className="group fixed bottom-6 right-6 z-50 flex flex-col items-center">
              {/* Tooltip */}
              <div className="mb-2 px-3 py-1 bg-indigo-700 text-white text-xs rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Chat with Infopedia AI
              </div>

              {/* Floating Chat Button */}
              <a
                href="/ai-chat"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-4 shadow-xl transition-all duration-300 ease-in-out flex items-center justify-center"
                aria-label="Chat with Infopedia AI"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.77 9.77 0 01-4-.84L3 20l1.84-4.6A8.96 8.96 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </a>
            </div>
          </>
        )}

        </div>
      </div>
      <Footer />
    </div>
  );
}

export default App;