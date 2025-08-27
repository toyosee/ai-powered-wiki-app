function SummaryCard({ summary, searchTerm }) {
  if (!summary) return null;

  const highlightText = (text, keyword) => {
    if (!keyword) return text;

    const regex = new RegExp(`(${keyword})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, idx) =>
      regex.test(part) ? (
        <span key={idx} className="bg-yellow-200 font-semibold">{part}</span>
      ) : (
        part
      )
    );
  };

  return (
    <div className="text-gray-800 leading-relaxed">
      {highlightText(summary, searchTerm)}
    </div>
  );
}

export default SummaryCard;