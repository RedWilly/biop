'use client';

import React, { useState } from 'react';

/**
 * Renders an <img> with a graceful fallback when the image fails to load.
 */
export interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
}

export default function SafeImage({ src, alt, className = '', fallback }: SafeImageProps): JSX.Element {
  const [failed, setFailed] = useState<boolean>(false);

  if (!src || failed) {
    return <>{fallback ?? null}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

