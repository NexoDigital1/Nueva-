import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface VirtualStoreImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackLabel?: string;
}

export const VirtualStoreImage: React.FC<VirtualStoreImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  loading = 'lazy',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#E9ECE9] px-4 text-center text-[#5A626A]"
        role="img"
        aria-label={alt}
      >
        <Package className="h-7 w-7 stroke-[1.5] opacity-70" />
        <span className="max-w-[180px] text-xs font-medium tracking-wide uppercase">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
