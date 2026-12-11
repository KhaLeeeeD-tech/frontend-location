import { useState } from 'react';
// Image avec repli élégant : jamais d'image cassée
export default function CarImage({ src, alt, className = '', style }) {
  const [err, setErr] = useState(false);
  if (err) return <div className={`car-fallback ${className}`} style={style}><span>{alt}</span></div>;
  return <img src={src} alt={alt} className={className} style={style} loading="lazy" onError={() => setErr(true)} />;
}
