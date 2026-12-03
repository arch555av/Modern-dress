import React, { useState } from 'react';
import { clsx } from 'clsx';
import { ImageOff } from 'lucide-react';
import { Skeleton } from './Skeleton';

export interface ImageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt: string;
  aspectRatio?: '1/1' | '3/4' | '4/5' | '16/9' | '2/3' | 'auto';
  objectFit?: 'cover' | 'contain';
  fallbackText?: string;
}

const aspectClasses = {
  '1/1': 'aspect-square',
  '3/4': 'aspect-[3/4]',
  '4/5': 'aspect-[4/5]',
  '16/9': 'aspect-video',
  '2/3': 'aspect-[2/3]',
  'auto': '',
};

export const ImageContainer: React.FC<ImageContainerProps> = ({
  src,
  alt,
  aspectRatio = '3/4',
  objectFit = 'cover',
  fallbackText,
  className,
  ...props
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div
      className={clsx(
        'relative overflow-hidden bg-zinc-900 border border-zinc-800/60',
        aspectClasses[aspectRatio],
        className
      )}
      {...props}
    >
      {!loaded && !error && src && (
        <Skeleton variant="image" className="absolute inset-0 w-full h-full" />
      )}

      {src && !error ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={clsx(
            'w-full h-full transition-opacity duration-300',
            objectFit === 'cover' ? 'object-cover' : 'object-contain',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-zinc-900/60 text-zinc-500">
          <ImageOff className="w-8 h-8 stroke-1 mb-2 text-zinc-600" />
          <span className="text-[11px] uppercase tracking-wider">{fallbackText || 'Image Unavailable'}</span>
        </div>
      )}
    </div>
  );
};
