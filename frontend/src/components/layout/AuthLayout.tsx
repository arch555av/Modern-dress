import React from 'react';
import { Link, Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-between">
      {/* Header bar */}
      <header className="px-6 py-6 max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 bg-gradient-to-br from-[#C9A96E] to-[#b76e79] flex items-center justify-center rounded-sm text-zinc-950 font-serif font-bold text-sm">
            M
          </div>
          <span className="font-serif tracking-widest text-lg font-medium text-zinc-100 group-hover:text-[#dfc491] transition-colors">
            MODERN DRESS
          </span>
        </Link>
        <Link
          to="/"
          className="text-xs uppercase tracking-wider text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          Return to Studio
        </Link>
      </header>

      {/* Main Form container with Split Fashion Imagery */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-zinc-900/60 border border-zinc-800/80 rounded-sm overflow-hidden shadow-2xl backdrop-blur-md">
          {/* Form Outlet */}
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <Outlet />
          </div>

          {/* Editorial Visual Panel */}
          <div className="hidden lg:relative lg:flex flex-col justify-between p-10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black border-l border-zinc-800/80 overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#C9A96E_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="relative z-10">
              <span className="text-[10px] uppercase tracking-widest text-[#C9A96E] font-mono">
                Collection 2026
              </span>
              <h2 className="mt-2 font-serif text-3xl font-medium text-zinc-100 leading-tight">
                Virtual fitting crafted with computational elegance.
              </h2>
            </div>
            <div className="relative z-10 pt-16">
              <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
                Experience high-precision drape estimation, 3D garment visualization, and curated outfit composition in your personal virtual fitting room.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-zinc-600">
        <p>&copy; {new Date().getFullYear()} Modern Dress Atelier. All rights reserved.</p>
      </footer>
    </div>
  );
};
