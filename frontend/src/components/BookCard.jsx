function BookCard({ book }) {
  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
    : 'https://via.placeholder.com/100x150?text=No+Cover';

  return (
    <div className="flex gap-4 items-start bg-gray-50 p-4 rounded-lg shadow-sm">
      <img src={coverUrl} alt={book.title} className="w-24 h-auto rounded" />
      <div className="flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{book.title}</h3>
          <p className="text-sm text-gray-600">
            {book.author_name ? book.author_name.join(', ') : 'Unknown Author'}
          </p>
        </div>
        <a
          href={`https://openlibrary.org${book.key}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 px-3 py-2 text-sm rounded-full bg-gradient-to-r from-teal-500 to-purple-600 text-white hover:from-teal-600 hover:to-purple-700 transition-all duration-200 w-fit"
        >
          View on Open Library
        </a>
      </div>
    </div>
  );
}

export default BookCard;