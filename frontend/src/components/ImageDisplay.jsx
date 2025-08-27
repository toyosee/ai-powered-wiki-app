function ImageDisplay({ imageUrl }) {
  return (
    <div className="my-4">
      <img src={imageUrl} alt="Topic visual" className="rounded shadow max-h-64 mx-auto" />
    </div>
  );
}

export default ImageDisplay;