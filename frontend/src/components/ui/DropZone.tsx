import React, { useCallback, useState } from 'react';
import { useDropzone, DropzoneOptions } from 'react-dropzone';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from './Button';

export interface DropZoneProps {
  onFileAccepted: (file: File) => void;
  accept?: DropzoneOptions['accept'];
  maxSize?: number;
  previewUrl?: string;
  onClearPreview?: () => void;
  label?: string;
  helperText?: string;
  className?: string;
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFileAccepted,
  accept = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
  },
  maxSize = 15 * 1024 * 1024, // 15MB
  previewUrl: initialPreviewUrl,
  onClearPreview,
  label = 'Upload garment or full-body photo',
  helperText = 'JPEG, PNG, or WEBP up to 15MB. Ensure natural lighting & clear posture.',
  className,
}) => {
  const [internalPreview, setInternalPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        const preview = URL.createObjectURL(file);
        setInternalPreview(preview);
        onFileAccepted(file);
      }
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
  });

  const activePreview = initialPreviewUrl || internalPreview;

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (internalPreview) {
      URL.revokeObjectURL(internalPreview);
      setInternalPreview(null);
    }
    if (onClearPreview) {
      onClearPreview();
    }
  };

  return (
    <div className={clsx('w-full space-y-2', className)}>
      {activePreview ? (
        <div className="relative rounded-sm overflow-hidden border border-zinc-700 bg-zinc-900 group aspect-[3/4] max-h-96 flex items-center justify-center">
          <img
            src={activePreview}
            alt="Upload preview"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<X className="w-4 h-4" />}
              onClick={handleClear}
            >
              Change Photo
            </Button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={clsx(
            'border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-colors duration-200 flex flex-col items-center justify-center',
            isDragActive
              ? 'border-[#C9A96E] bg-[#C9A96E]/5'
              : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/30'
          )}
        >
          <input {...getInputProps()} />
          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 mb-4 group-hover:text-zinc-200">
            {isDragActive ? (
              <UploadCloud className="w-6 h-6 text-[#C9A96E] animate-bounce" />
            ) : (
              <ImageIcon className="w-6 h-6" />
            )}
          </div>
          <p className="text-sm font-medium text-zinc-200">{label}</p>
          <p className="mt-1 text-xs text-zinc-500 max-w-xs">{helperText}</p>
          <span className="mt-4 inline-block text-[11px] uppercase tracking-wider text-[#C9A96E] font-medium hover:underline">
            or browse files
          </span>
        </div>
      )}

      {fileRejections.length > 0 && (
        <p className="text-xs text-rose-400">
          File is invalid or exceeds the 15MB limit. Please choose a supported image.
        </p>
      )}
    </div>
  );
};
