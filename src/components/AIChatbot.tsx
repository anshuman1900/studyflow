'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const studyTips: Record<string, string> = {
  'focus': 'To improve focus: try the Pomodoro technique (25min work, 5min break), eliminate distractions, use noise-cancelling headphones, and study in a dedicated workspace. Consistency is key!',
  'memory': 'For better memory retention: use active recall (test yourself), spaced repetition (review at increasing intervals), teach concepts to others, and connect new info to what you already know.',
  'motivation': 'To stay motivated: set clear goals, break tasks into small chunks, reward yourself after milestones, study with friends, and remember why you started. Progress > perfection!',
  'time': 'For time management: use a planner, prioritize tasks with the Eisenhower matrix, batch similar tasks, say no to distractions, and schedule breaks to avoid burnout.',
  'exam': 'For exam prep: start early, create a study schedule, practice past papers, focus on weak areas, get enough sleep before the exam, and arrive early to settle in.',
  'stress': 'To manage study stress: take regular breaks, exercise, practice deep breathing, maintain a sleep schedule, talk to someone, and remember it\'s okay to take a day off.',
  'note': 'For effective note-taking: use the Cornell method, write in your own words, use bullet points and diagrams, review notes within 24hrs, and highlight key concepts.',
  'procrastination': 'To beat procrastination: use the 2-minute rule (if it takes <2 min, do it now), remove temptations, set deadlines, start with the hardest task, and forgive yourself for slip-ups.',
};

function getAIResponse(question: string): string {
  const lower = question.toLowerCase();

  for (const [key, tip] of Object.entries(studyTips)) {
    if (lower.includes(key)) return tip;
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return 'Hey! I\'m your StudyFlow AI assistant. Ask me anything about studying, focus, memory, time management, or exam prep!';
  }

  if (lower.includes('help') || lower.includes('what can you')) {
    return 'I can help with: Focus techniques, Memory retention, Motivation, Time management, Exam preparation, Stress management, Note-taking strategies, and Beating procrastination. Just ask!';
  }

  if (lower.includes('pomodoro') || lower.includes('timer')) {
    return 'The Pomodoro Technique: Study for 25 minutes, take a 5-min break. After 4 cycles, take a 15-30 min break. This maintains focus and prevents burnout. Use the timer on your dashboard!';
  }

  if (lower.includes('break') || lower.includes('rest')) {
    return 'Breaks are essential! Take 5-10 min breaks every 25-50 mins. During breaks: stretch, walk, hydrate, look away from screens. Avoid social media - it drains mental energy.';
  }

  if (lower.includes('thank')) {
    return 'You\'re welcome! Keep up the great studying. Remember, consistency beats intensity. You\'ve got this!';
  }

  return 'That\'s a great question! For studying, I recommend: 1) Break it into small chunks, 2) Use active recall, 3) Take regular breaks, 4) Stay hydrated, 5) Get enough sleep. Want me to elaborate on any of these?';
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi! I\'m your StudyFlow AI. Ask me anything about studying, focus, memory, or exam prep!',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getAIResponse(userMsg.content),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 800 + Math.random() * 700);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center glow-strong shadow-lg"
      >
        {isOpen ? <X className="w-6 h-6 text-white" /> : <MessageCircle className="w-6 h-6 text-white" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] h-[500px] glass-strong rounded-2xl flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text-primary">StudyFlow AI</h3>
                <p className="text-xs text-text-muted">Ask me anything about studying</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-accent-primary/20 text-accent-primary'
                      : 'bg-accent-secondary/20 text-accent-secondary'
                  }`}>
                    {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`max-w-[80%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-accent-primary/20 text-text-primary rounded-tr-none'
                      : 'bg-white/5 text-text-secondary rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2"
                >
                  <div className="w-7 h-7 rounded-lg bg-accent-secondary/20 text-accent-secondary flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white/5 px-4 py-3 rounded-xl rounded-tl-none">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-white/10">
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about studying..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-text-primary text-sm placeholder:text-text-muted outline-none focus:border-accent-primary/50 transition-colors"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={!input.trim()}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white disabled:opacity-50 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
