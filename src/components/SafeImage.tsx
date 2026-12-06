import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Evverse media'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-light-primary/15 via-light-secondary-container/40 to-light-surface-container-high text-light-primary ${className}`}
      >
        <Sparkles className="w-6 h-6 opacity-70" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center text-[11px] font-medium text-light-on-surface-variant truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
