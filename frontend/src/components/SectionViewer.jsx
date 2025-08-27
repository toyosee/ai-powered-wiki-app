function SectionViewer({ sections }) {
  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold mb-2 text-gray-700">Sections:</h2>
      {sections.map((sec, idx) => (
        <div key={idx} className="mb-4">
          <h3 className="text-blue-600 font-bold">{sec.title}</h3>
          <p className="text-gray-700">{sec.text}</p>
        </div>
      ))}
    </div>
  );
}

export default SectionViewer;