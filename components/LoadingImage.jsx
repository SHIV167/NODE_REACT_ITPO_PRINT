import { useState } from 'react';

export default function LoadingImage({ src, alt = '', className = '' }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <span className={`img-wrap${loaded ? ' loaded' : ''}`}>
      {!loaded && !failed && <span className="img-spinner" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        className={className}
        crossOrigin="anonymous"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </span>
  );
}

export function waitForImages(root = document) {
  const images = [...root.querySelectorAll('img')];
  return Promise.all(
    images.map(
      (img) =>
        img.complete && img.naturalWidth > 0
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            })
    )
  );
}
