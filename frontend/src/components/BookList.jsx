import { useState, useEffect } from 'react';
import BookCard from './BookCard';
import { fetchBooks } from '../api/wikipedia';
import { FaSpinner } from 'react-icons/fa';

function BookList({ query }) {
  const [books, setBooks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const booksPerPage = 5;

  useEffect(() => {
    async function loadBooks() {
      setLoading(true);
      const results = await fetchBooks(query);
      setBooks(results);
      setCurrentPage(1); // Reset to first page on new query
      setLoading(false);
    }
    loadBooks();
  }, [query]);

  const totalPages = Math.ceil(books.length / booksPerPage);
  const currentBooks = books.slice(
    (currentPage - 1) * booksPerPage,
    currentPage * booksPerPage
  );

  const handlePageClick = (pageNum) => {
    setCurrentPage(pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-3xl mx-auto">
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <FaSpinner className="animate-spin text-teal-500 text-3xl" />
        </div>
      ) : (
        <>
          <div className="grid gap-4">
            {currentBooks.map((book, i) => (
              <BookCard key={`${book.key}-${i}`} book={book} />
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => handlePageClick(i + 1)}
                className={`px-3 py-1 text-sm rounded-full transition-all duration-200 ${
                  currentPage === i + 1
                    ? 'bg-gradient-to-r from-teal-500 to-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default BookList;