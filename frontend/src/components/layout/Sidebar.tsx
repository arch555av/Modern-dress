import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Sparkles,
  ShoppingBag,
  Layers,
  History as HistoryIcon,
  BookmarkCheck,
  Compass,
  Settings,
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const navigationItems: SidebarItem[] = [
  { name: 'Dashboard', href: '/home', icon: Home },
  { name: 'Fitting Studio', href: '/studio', icon: Sparkles, badge: 'Flagship' },
  { name: 'Garment Archive', href: '/catalog', icon: ShoppingBag },
  { name: 'Outfit Builder', href: '/outfits', icon: Layers },
  { name: 'Saved Looks', href: '/saved-looks', icon: BookmarkCheck },
  { name: 'Recommendations', href: '/recommendations', icon: Compass },
  { name: 'Try-On History', href: '/history', icon: HistoryIcon },
  { name: 'Studio Settings', href: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="hidden md:flex flex-col w-64 bg-zinc-950 border-r border-zinc-800/80 shrink-0 select-none">
      <div className="flex-1 py-6 px-4 space-y-8 overflow-y-auto">
        <div className="space-y-1">
          <p className="px-3 text-[10px] uppercase tracking-widest text-zinc-500 font-semibold mb-3">
            Atelier Workspace
          </p>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  clsx(
                    'group flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-sm transition-all duration-150',
                    isActive
                      ? 'bg-zinc-900 text-[#C9A96E] border-l-2 border-[#C9A96E] font-semibold pl-2.5'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50'
                  )
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0 transition-colors" />
                  <span className="tracking-wide">{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#C9A96E]/15 text-[#dfc491] font-mono">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Studio Editorial Quote Box */}
        <div className="p-4 rounded-sm bg-gradient-to-br from-zinc-900/60 to-zinc-900/20 border border-zinc-800/60 text-zinc-400">
          <p className="font-serif italic text-xs leading-relaxed text-zinc-300">
            &ldquo;Fashion is the armor to survive the reality of everyday life.&rdquo;
          </p>
          <span className="mt-2 block text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
            — Bill Cunningham
          </span>
        </div>
      </div>
    </aside>
  );
};
