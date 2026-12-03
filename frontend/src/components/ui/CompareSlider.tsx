import React from 'react';
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from 'react-compare-slider';
import { clsx } from 'clsx';

export interface CompareSliderProps {
  originalImage: string;
  resultImage: string;
  originalLabel?: string;
  resultLabel?: string;
  className?: string;
  position?: number;
}

export const CompareSlider: React.FC<CompareSliderProps> = ({
  originalImage,
  resultImage,
  originalLabel = 'Original Look',
  resultLabel = 'Dressed Look',
  className,
  position = 50,
}) => {
  return (
    <div className={clsx('relative rounded-sm overflow-hidden select-none border border-zinc-800 bg-zinc-950', className)}>
      <ReactCompareSlider
        position={position}
        itemOne={
          <div className="relative w-full h-full">
            <ReactCompareSliderImage
              src={originalImage}
              alt={originalLabel}
              style={{ objectFit: 'cover' }}
            />
            <span className="absolute bottom-3 left-3 bg-zinc-900/80 backdrop-blur-sm border border-zinc-700/60 text-zinc-300 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm pointer-events-none">
              {originalLabel}
            </span>
          </div>
        }
        itemTwo={
          <div className="relative w-full h-full">
            <ReactCompareSliderImage
              src={resultImage}
              alt={resultLabel}
              style={{ objectFit: 'cover' }}
            />
            <span className="absolute bottom-3 right-3 bg-[#C9A96E]/90 backdrop-blur-sm text-zinc-950 font-medium text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm pointer-events-none">
              {resultLabel}
            </span>
          </div>
        }
        className="w-full h-full"
      />
    </div>
  );
};
