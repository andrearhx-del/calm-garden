"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BookOpen, Flower2, MessageCircle, Toolbox } from 'lucide-react';

const navItems = [
  { name: 'Home', href: '/', icon: LayoutDashboard },
  { name: 'Journal', href: '/journal', icon: BookOpen },
  { name: 'Garden', href: '/garden', icon: Flower2 },
  { name: 'Sprout', href: '/sprout', icon: MessageCircle },
  { name: 'Tools', href: '/tools', icon: Toolbox },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-calm-accent/10 h-16 flex items-center justify-around px-2 z-40 shadow-lg">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              isActive ? 'text-calm-primary' : 'text-calm-textLight hover:text-calm-primary'
            }`}
          >
            <item.icon size={20} className={isActive ? 'scale-110 transition-transform font-bold' : ''} />
            <span className="text-[10px] font-bold tracking-tight">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}