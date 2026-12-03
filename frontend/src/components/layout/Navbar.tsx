import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Sparkles, LogOut, User as UserIcon, Settings, Layers, FileText, Download, Package } from 'lucide-react';
import { useAuth } from '../../stores/auth';
import { Avatar } from '../ui/Avatar';
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from '@headlessui/react';
import { clsx } from 'clsx';

export interface NavbarProps {
  transparent?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ transparent = false }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      className={clsx(
        'sticky top-0 z-40 w-full transition-all duration-200 border-b',
        transparent
          ? 'bg-zinc-950/70 backdrop-blur-md border-zinc-800/40'
          : 'bg-zinc-950/90 backdrop-blur-md border-zinc-800/80'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <Link
            to={isAuthenticated ? '/home' : '/'}
            className="flex items-center gap-2 group"
          >
            <div className="w-7 h-7 bg-gradient-to-br from-[#C9A96E] to-[#b76e79] flex items-center justify-center rounded-sm text-zinc-950 font-serif font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
              M
            </div>
            <span className="font-serif tracking-widest text-lg font-medium text-zinc-100 group-hover:text-[#dfc491] transition-colors">
              MODERN DRESS
            </span>
          </Link>

          {/* Quick links when authenticated */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center space-x-1">
              <Link
                to="/studio"
                className={clsx(
                  'px-3 py-1.5 text-xs uppercase tracking-wider font-medium rounded-sm transition-colors flex items-center gap-1.5',
                  location.pathname === '/studio'
                    ? 'text-[#C9A96E] bg-[#C9A96E]/10'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60'
                )}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C9A96E]" />
                Studio
              </Link>
              <Link
                to="/catalog"
                className={clsx(
                  'px-3 py-1.5 text-xs uppercase tracking-wider font-medium rounded-sm transition-colors',
                  location.pathname.startsWith('/catalog')
                    ? 'text-[#C9A96E] bg-[#C9A96E]/10'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60'
                )}
              >
                Catalog
              </Link>
              <Link
                to="/outfits"
                className={clsx(
                  'px-3 py-1.5 text-xs uppercase tracking-wider font-medium rounded-sm transition-colors',
                  location.pathname === '/outfits'
                    ? 'text-[#C9A96E] bg-[#C9A96E]/10'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60'
                )}
              >
                Outfits
              </Link>
            </nav>
          )}
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          {/* Academic Deliverables Download Buttons */}
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-sm p-0.5">
            <a
              href="/Modern_Dress_2_0_Complete_Project_Avnish_Pandey.zip"
              download="Modern_Dress_2_0_Complete_Project_Avnish_Pandey.zip"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] uppercase tracking-wider font-medium text-amber-400 hover:text-amber-300 hover:bg-amber-950/40 rounded-sm transition-colors"
              title="Download Complete Project Source Code, Database, Architecture, & Tests (ZIP)"
            >
              <Package className="w-3 h-3 text-amber-400" />
              <span>Project ZIP</span>
            </a>
            <span className="text-zinc-700">|</span>
            <a
              href="/Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf"
              download="Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] uppercase tracking-wider font-medium text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 rounded-sm transition-colors"
              title="Download University Project Report (PDF)"
            >
              <Download className="w-3 h-3 text-emerald-400" />
              <span className="hidden md:inline">Report (PDF)</span>
              <span className="md:hidden">PDF</span>
            </a>
            <span className="text-zinc-700">|</span>
            <a
              href="/Modern_Dress_2_0_Project_Report_Avnish_Pandey.docx"
              download="Modern_Dress_2_0_Project_Report_Avnish_Pandey.docx"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] uppercase tracking-wider font-medium text-[#C9A96E] hover:text-[#dfc491] hover:bg-[#C9A96E]/10 rounded-sm transition-colors"
              title="Download Academic Project Report (Word .docx)"
            >
              <FileText className="w-3 h-3 text-[#C9A96E]" />
              <span className="hidden lg:inline">Word (.docx)</span>
              <span className="lg:hidden">DOCX</span>
            </a>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="p-2 text-zinc-400 hover:text-zinc-200 rounded-sm hover:bg-zinc-900/80 transition-colors hidden sm:flex items-center gap-2 text-xs"
              title="Search catalog"
            >
              <Search className="w-4 h-4" />
              <span className="text-zinc-500 hidden lg:inline">Search archive...</span>
            </button>
          )}

          {isAuthenticated ? (
            <Menu as="div" className="relative ml-2">
              <MenuButton className="flex items-center gap-2.5 p-1 rounded-full hover:ring-1 hover:ring-zinc-700 transition-all cursor-pointer">
                <Avatar
                  name={user?.name}
                  src={user?.profile?.avatarUrl}
                  size="sm"
                />
                <span className="text-xs font-medium text-zinc-300 hidden md:inline max-w-[120px] truncate">
                  {user?.name}
                </span>
              </MenuButton>

              <Transition
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <MenuItems className="absolute right-0 mt-2 w-56 origin-top-right bg-zinc-900 border border-zinc-800 rounded-sm shadow-2xl py-1 text-sm focus:outline-none z-50">
                  <div className="px-4 py-2.5 border-b border-zinc-800/80">
                    <p className="text-xs font-medium text-zinc-200 truncate">{user?.name}</p>
                    <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
                  </div>

                  <MenuItem>
                    {({ focus }) => (
                      <Link
                        to="/profile"
                        className={clsx(
                          'flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-300 transition-colors',
                          focus && 'bg-zinc-800 text-white'
                        )}
                      >
                        <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
                        My Profile & Fit
                      </Link>
                    )}
                  </MenuItem>

                  <MenuItem>
                    {({ focus }) => (
                      <Link
                        to="/saved-looks"
                        className={clsx(
                          'flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-300 transition-colors',
                          focus && 'bg-zinc-800 text-white'
                        )}
                      >
                        <Layers className="w-3.5 h-3.5 text-zinc-400" />
                        Saved Looks
                      </Link>
                    )}
                  </MenuItem>

                  <MenuItem>
                    {({ focus }) => (
                      <Link
                        to="/settings"
                        className={clsx(
                          'flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-300 transition-colors',
                          focus && 'bg-zinc-800 text-white'
                        )}
                      >
                        <Settings className="w-3.5 h-3.5 text-zinc-400" />
                        Settings
                      </Link>
                    )}
                  </MenuItem>

                  <MenuItem>
                    {({ focus }) => (
                      <a
                        href="/Modern_Dress_2_0_Complete_Project_Avnish_Pandey.zip"
                        download="Modern_Dress_2_0_Complete_Project_Avnish_Pandey.zip"
                        className={clsx(
                          'flex items-center gap-2.5 px-4 py-2 text-xs text-amber-400 transition-colors',
                          focus && 'bg-zinc-800 text-white'
                        )}
                      >
                        <Package className="w-3.5 h-3.5 text-amber-400" />
                        Download Project ZIP (Code + Docs)
                      </a>
                    )}
                  </MenuItem>

                  <MenuItem>
                    {({ focus }) => (
                      <a
                        href="/Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf"
                        download="Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf"
                        className={clsx(
                          'flex items-center gap-2.5 px-4 py-2 text-xs text-emerald-400 transition-colors',
                          focus && 'bg-zinc-800 text-white'
                        )}
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        Download Report (PDF)
                      </a>
                    )}
                  </MenuItem>

                  <MenuItem>
                    {({ focus }) => (
                      <a
                        href="/Modern_Dress_2_0_Project_Report_Avnish_Pandey.docx"
                        download="Modern_Dress_2_0_Project_Report_Avnish_Pandey.docx"
                        className={clsx(
                          'flex items-center gap-2.5 px-4 py-2 text-xs text-[#dfc491] transition-colors',
                          focus && 'bg-zinc-800 text-white'
                        )}
                      >
                        <FileText className="w-3.5 h-3.5 text-[#C9A96E]" />
                        Download Report (.docx)
                      </a>
                    )}
                  </MenuItem>

                  <div className="border-t border-zinc-800/80 my-1" />

                  <MenuItem>
                    {({ focus }) => (
                      <button
                        onClick={handleLogout}
                        className={clsx(
                          'flex w-full items-center gap-2.5 px-4 py-2 text-xs text-rose-400 transition-colors cursor-pointer',
                          focus && 'bg-rose-950/30 text-rose-300'
                        )}
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    )}
                  </MenuItem>
                </MenuItems>
              </Transition>
            </Menu>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-xs uppercase tracking-wider font-medium text-zinc-300 hover:text-white px-3 py-1.5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-xs uppercase tracking-wider font-medium bg-[#C9A96E] text-zinc-950 hover:bg-[#b99355] px-4 py-2 rounded-sm transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
