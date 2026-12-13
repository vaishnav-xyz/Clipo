import { useState, useEffect } from 'react';
import { X, Images, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function GalleryImage({ src, alt, className, onClick }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return null;

  return (
    <button type="button" className={`response-gallery-cell ${className || ''}`} onClick={onClick}>
      <img src={src} alt={alt || ''} loading="lazy" onError={() => setFailed(true)} />
    </button>
  );
}

export default function ResponseImageGallery({ images = [] }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const validImages = images.filter(img => img?.url);

  // Add keyboard navigation support (Left/Right arrow keys, Escape key)
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        setLightboxIndex(prev => (prev === 0 ? validImages.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex(prev => (prev === validImages.length - 1 ? 0 : prev + 1));
      } else if (e.key === 'Escape') {
        setLightboxIndex(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, validImages.length]);

  if (validImages.length === 0) return null;

  if (validImages.length === 1) {
    return (
      <>
        <div className="response-image-gallery response-image-gallery--single">
          <GalleryImage
            src={validImages[0].url}
            alt={validImages[0].description}
            onClick={() => setLightboxIndex(0)}
          />
        </div>
        <AnimatePresence>
          {lightboxIndex !== null && (
            <motion.div
              className="gallery-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIndex(null)}
            >
              <div className="gallery-lightbox-topbar" onClick={e => e.stopPropagation()}>
                <div className="gallery-lightbox-counter">1 / 1</div>
                <div className="gallery-lightbox-actions">
                  <a
                    href={validImages[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gallery-lightbox-btn"
                    title="Open original image"
                    aria-label="Open original image"
                  >
                    <ExternalLink size={18} />
                  </a>
                  <button
                    type="button"
                    className="gallery-lightbox-btn"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close gallery"
                    title="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="gallery-lightbox-content">
                <div className="gallery-lightbox-img-wrapper" onClick={e => e.stopPropagation()}>
                  <motion.img
                    src={validImages[0].url}
                    alt={validImages[0].description || ''}
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  />
                </div>
              </div>

              <div className="gallery-lightbox-bottom" onClick={e => e.stopPropagation()}>
                {validImages[0].description && (
                  <div className="gallery-lightbox-caption">
                    {validImages[0].description}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  const display = validImages.slice(0, 3);
  const extraCount = Math.max(0, validImages.length - 3);
  const main = display[0];
  const secondary = display.slice(1);

  return (
    <>
      <div className="response-image-gallery">
        <GalleryImage
          src={main.url}
          alt={main.description}
          className="gallery-main"
          onClick={() => setLightboxIndex(0)}
        />
        {secondary.length > 0 && (
          <div className="gallery-side">
            {secondary.map((img, idx) => (
              <GalleryImage
                key={img.url}
                src={img.url}
                alt={img.description}
                className="gallery-side-item"
                onClick={() => setLightboxIndex(idx + 1)}
              />
            ))}
            {secondary.length === 1 && <div className="gallery-side-placeholder" aria-hidden />}
          </div>
        )}
        {extraCount > 0 && (
          <button
            type="button"
            className="gallery-more-badge"
            onClick={() => setLightboxIndex(3)}
            aria-label={`View all ${validImages.length} images`}
          >
            <Images size={14} />
            <span>+{validImages.length - 3}</span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            className="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
          >
            <div className="gallery-lightbox-topbar" onClick={e => e.stopPropagation()}>
              <div className="gallery-lightbox-counter">
                {lightboxIndex + 1} / {validImages.length}
              </div>
              <div className="gallery-lightbox-actions">
                <a
                  href={validImages[lightboxIndex]?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gallery-lightbox-btn"
                  title="Open original image"
                  aria-label="Open original image"
                >
                  <ExternalLink size={18} />
                </a>
                <button
                  type="button"
                  className="gallery-lightbox-btn"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close gallery"
                  title="Close"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="gallery-lightbox-content">
              {validImages.length > 1 && (
                <button
                  type="button"
                  className="gallery-nav-btn prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(prev => (prev === 0 ? validImages.length - 1 : prev - 1));
                  }}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={24} />
                </button>
              )}

              <div className="gallery-lightbox-img-wrapper" onClick={e => e.stopPropagation()}>
                <motion.img
                  key={validImages[lightboxIndex]?.url}
                  src={validImages[lightboxIndex]?.url}
                  alt={validImages[lightboxIndex]?.description || ''}
                  initial={{ scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                />
              </div>

              {validImages.length > 1 && (
                <button
                  type="button"
                  className="gallery-nav-btn next"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(prev => (prev === validImages.length - 1 ? 0 : prev + 1));
                  }}
                  aria-label="Next image"
                >
                  <ChevronRight size={24} />
                </button>
              )}
            </div>

            <div className="gallery-lightbox-bottom" onClick={e => e.stopPropagation()}>
              {validImages[lightboxIndex]?.description && (
                <div className="gallery-lightbox-caption">
                  {validImages[lightboxIndex].description}
                </div>
              )}

              {validImages.length > 1 && (
                <div className="gallery-lightbox-thumbs">
                  {validImages.map((img, idx) => (
                    <button
                      key={img.url}
                      type="button"
                      className={idx === lightboxIndex ? 'active' : ''}
                      onClick={() => setLightboxIndex(idx)}
                    >
                      <img src={img.url} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
