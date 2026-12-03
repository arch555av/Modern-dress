import React from 'react';
import { Toaster, toast as hotToast, ToastOptions } from 'react-hot-toast';

export const studioToast = {
  success: (message: string, options?: ToastOptions) =>
    hotToast.success(message, {
      iconTheme: {
        primary: '#C9A96E',
        secondary: '#121215',
      },
      ...options,
    }),
  error: (message: string, options?: ToastOptions) =>
    hotToast.error(message, {
      iconTheme: {
        primary: '#b76e79',
        secondary: '#121215',
      },
      ...options,
    }),
  info: (message: string, options?: ToastOptions) =>
    hotToast(message, {
      ...options,
    }),
};

export const StudioToaster: React.FC = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#121215',
          color: '#f4f4f5',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
          fontSize: '13px',
          letterSpacing: '0.01em',
          padding: '12px 18px',
          borderRadius: '2px',
        },
      }}
    />
  );
};
