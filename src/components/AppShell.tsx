'use client';

import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import AIChatbot from './AIChatbot';
import FloatingTimer from './FloatingTimer';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-20">
        <Header />
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="p-6 pt-2"
        >
          {children}
        </motion.main>
      </div>
      <FloatingTimer />
      <AIChatbot />
    </div>
  );
}
