'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Lightbulb,
  Trophy,
  Settings,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from './ThemeProvider';

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/insights', icon: Lightbulb, label: 'Insights' },
  { href: '/achievements', icon: Trophy, label: 'Achievements' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-8 z-50"
    >
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="mb-12"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center glow">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
      </motion.div>

      <nav className="flex flex-col gap-2 flex-1">
        {navItems.map((item, i) => {
          const isActive = pathname === item.href;
          return (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i, duration: 0.4 }}
            >
              <Link href={item.href}>
                <motion.div
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 group ${
                    isActive
                      ? 'bg-accent-primary/20 text-accent-primary'
                      : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-accent-primary"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <div className="absolute left-14 px-3 py-1.5 rounded-lg glass-strong text-sm text-text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    {item.label}
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </nav>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        className="w-12 h-12 rounded-xl flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-glass-hover transition-colors group relative"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        <div className="absolute left-14 px-3 py-1.5 rounded-lg glass-strong text-sm text-text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </div>
      </motion.button>
    </motion.aside>
  );
}
