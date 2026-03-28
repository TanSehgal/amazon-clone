import { useState } from 'react';

export default function ImageCarousel({ images = [], alt }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!images.length) return null;

  return (
    <div className="carousel-layout">
      <div className="thumbnail-column">
        {images.map((image, index) => (
          <button
            key={image.id}
            className={`thumbnail-btn ${selectedIndex === index ? 'active-thumb' : ''}`}
            onClick={() => setSelectedIndex(index)}
          >
            <img src={image.image_url} alt={`${alt} ${index + 1}`} />
          </button>
        ))}
      </div>

      <div className="main-image-panel">
        <img src={images[selectedIndex].image_url} alt={alt} className="detail-main-image" />
      </div>
    </div>
  );
}
