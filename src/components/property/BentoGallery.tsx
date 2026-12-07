import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { PropertyImage } from '../../types/database';

interface BentoGalleryProps {
  images: PropertyImage[];
  title: string;
}

export const BentoGallery: React.FC<BentoGalleryProps> = ({ images, title }) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const displayImages = images.slice(0, 5);

  const prev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex(lightboxIndex === 0 ? images.length - 1 : lightboxIndex - 1);
  };

  const next = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex(lightboxIndex === images.length - 1 ? 0 : lightboxIndex + 1);
  };

  return (
    <>
      <div className="position-relative">
        <div className="bento-gallery">
          {displayImages.map((img, index) => (
            <div
              key={img.id}
              className={`bento-item ${index === 0 ? 'main' : ''}`}
              onClick={() => setLightboxIndex(index)}
            >
              <img src={img.image_url} alt={img.caption || title} />
              <span
                className="position-absolute bottom-0 start-0 m-2 glass-badge"
                style={{ fontSize: '0.7rem' }}
              >
                {img.category}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="btn btn-light btn-sm fw-semibold rounded-pill position-absolute bottom-0 end-0 m-3 shadow d-flex align-items-center gap-2 px-3"
        >
          <Images size={16} className="text-sky-primary" />
          View All {images.length} Photos
        </button>
      </div>

      {/* Full-Screen Lightbox */}
      {lightboxIndex !== null && images[lightboxIndex] && (
        <div className="lightbox-backdrop">
          <div className="d-flex justify-content-between align-items-center text-white">
            <div>
              <span className="badge bg-info text-dark me-2">
                {images[lightboxIndex].category}
              </span>
              <span className="small opacity-75">
                {lightboxIndex + 1} / {images.length} — {images[lightboxIndex].caption || title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="btn btn-light btn-sm rounded-circle p-2"
              aria-label="Close gallery"
            >
              <X size={18} />
            </button>
          </div>

          <div className="d-flex align-items-center justify-content-center flex-grow-1 position-relative my-3">
            <button
              type="button"
              onClick={prev}
              className="btn btn-light rounded-circle p-2 position-absolute start-0 ms-2"
              aria-label="Previous image"
            >
              <ChevronLeft size={22} />
            </button>

            <img
              src={images[lightboxIndex].image_url}
              alt={images[lightboxIndex].caption || title}
              className="rounded-4 shadow-lg"
              style={{ maxHeight: '76vh', maxWidth: '88vw', objectFit: 'contain' }}
            />

            <button
              type="button"
              onClick={next}
              className="btn btn-light rounded-circle p-2 position-absolute end-0 me-2"
              aria-label="Next image"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <div className="d-flex justify-content-center gap-2 overflow-auto pb-1">
            {images.map((img, idx) => (
              <img
                key={img.id}
                src={img.image_url}
                alt={img.category}
                onClick={() => setLightboxIndex(idx)}
                className="rounded-2 object-fit-cover"
                style={{
                  width: 64,
                  height: 44,
                  cursor: 'pointer',
                  opacity: idx === lightboxIndex ? 1 : 0.45,
                  border: idx === lightboxIndex ? '2px solid #38bdf8' : '2px solid transparent',
                }}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
