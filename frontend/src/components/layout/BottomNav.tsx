import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sparkles, ShoppingBag, Layers, User } from 'lucide-react';
import { clsx } from 'clsx';

const mobileNavItems = [
  { name: 'Home', href: '/home', icon: Home },
  { name: 'Studio', href: '/studio', icon: Sparkles },
  { name: 'Catalog', href: '/catalog', icon: ShoppingBag },
  { name: 'Outfits', href: '/outfits', icon: Layers },
  { name: 'Profile', href: '/profile', icon: User },
];

export const BottomNav: React.FC = () => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-lg border-t border-zinc-800/80 px-2 py-1.5">
      <div className="flex items-center justify-around">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center justify-center py-1 px-3 text-[10px] tracking-wider transition-colors',
                  isActive
                    ? 'text-[#C9A96E] font-medium'
                    : 'text-zinc-400 hover:text-zinc-200'
                )
              }
            >
              <Icon className="w-5 h-5 mb-1" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
