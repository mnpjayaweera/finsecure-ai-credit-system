import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, TrendingUp, FileText, CreditCard,
  Settings, Menu, LogOut, Brain, Send, Bot, User,
  Sparkles, Loader2, MessageCircle, Trash2
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export function Chatbot() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Send welcome message on load
    const now = new Date();
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: `Hello! 👋 I'm your **FinSecure AI Assistant**.\n\nI can help you with:\n- 💰 **Loan Advice** — Check eligibility and get recommendations\n- 📊 **Credit Score** — Understand and improve your score\n- 💸 **Expense Analysis** — Optimize your spending\n- 📈 **Business Growth** — Financial strategies\n\nWhat would you like to know about?`,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
    inputRef.current?.focus();
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSending(true);

    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/api/chatbot/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage.content }),
      });

      const data = await res.json();

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply || 'Sorry, I could not process your request.',
        timestamp: data.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '❌ Failed to connect to the server. Please make sure the backend is running.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    const now = new Date();
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: `Chat cleared! 🧹\n\nHow can I help you today?\n- 💰 Loan advice\n- 📊 Credit score tips\n- 💸 Expense analysis\n- 📈 Business growth`,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
  };

  // Format markdown-like text
  const formatMessage = (text: string) => {
    return text.split('\n').map((line, i) => {
      // Bold text
      let formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Bullet points
      if (formatted.startsWith('- ')) {
        formatted = `<span class="flex items-start gap-2"><span class="text-accent mt-1">•</span><span>${formatted.substring(2)}</span></span>`;
      }
      // Number points
      if (/^\d+\.\s/.test(formatted)) {
        formatted = `<span class="flex items-start gap-2"><span class="text-accent font-bold">${formatted.match(/^\d+/)![0]}.</span><span>${formatted.replace(/^\d+\.\s/, '')}</span></span>`;
      }
      return formatted;
    }).join('<br/>');
  };

  const quickQuestions = [
    { label: '💰 Loan Advice', message: 'What loan can I apply for?' },
    { label: '📊 My Credit Score', message: 'How can I improve my credit score?' },
    { label: '💸 Expense Tips', message: 'How can I reduce my expenses?' },
    { label: '👋 Hello', message: 'Hello, I need some help' },
  ];

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/business' },
    { icon: TrendingUp, label: t('nav.transactions'), path: '/transactions' },
    { icon: FileText, label: t('nav.reports'), path: '/report' },
    { icon: CreditCard, label: t('nav.loans'), path: '/loans' },
    { icon: Brain, label: t('nav.aiAnalysis'), path: '/ai-analysis' },
    { icon: MessageCircle, label: 'AI Chatbot', path: '/chatbot', active: true },
    { icon: Settings, label: t('nav.settings'), path: '/settings' },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 0 }}
        className="bg-sidebar border-r border-sidebar-border overflow-hidden"
      >
        <div className="h-full flex flex-col p-6">
          <Logo size="md" className="mb-8" />
          <nav className="flex-1 space-y-2">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  item.active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </nav>
          <button
            onClick={() => { localStorage.clear(); navigate('/'); }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </motion.aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Header */}
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-accent/10 transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">FinSecure AI Assistant</h1>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-xs text-muted-foreground">Online — Ready to help</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={clearChat}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-accent/10 transition-colors text-muted-foreground hover:text-foreground"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-sm">Clear</span>
            </button>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>

        {/* CHAT MESSAGES */}
        <main className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {/* Bot Avatar */}
              {msg.role === 'assistant' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}

              {/* Message Bubble */}
              <div className={`max-w-[75%] ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-primary to-accent text-white rounded-2xl rounded-tr-md'
                  : 'bg-card border border-border rounded-2xl rounded-tl-md'
              } px-5 py-4`}>
                <div
                  className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-white' : ''}`}
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                />
                <div className={`text-xs mt-2 ${
                  msg.role === 'user' ? 'text-white/60' : 'text-muted-foreground'
                }`}>
                  {msg.timestamp}
                </div>
              </div>

              {/* User Avatar */}
              {msg.role === 'user' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
            </motion.div>
          ))}

          {/* Typing Indicator */}
          {sending && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 justify-start"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-md px-5 py-4">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                  <span className="text-sm text-muted-foreground">AI is thinking...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </main>

        {/* QUICK QUESTIONS */}
        {messages.length <= 1 && (
          <div className="px-6 pb-3">
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(q.message);
                    setTimeout(() => {
                      setInput(q.message);
                      sendMessage();
                    }, 100);
                  }}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-accent/50 transition-all text-sm"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* INPUT BAR */}
        <div className="p-4 border-t border-border bg-card/50 backdrop-blur-xl">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <div className="flex-1 flex items-center bg-background border border-border rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-accent focus-within:border-accent transition-all">
              <Sparkles className="w-5 h-5 text-purple-500 shrink-0 mr-3" />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about loans, credit score, expenses..."
                className="flex-1 bg-transparent outline-none text-sm"
                disabled={sending}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              className="w-12 h-12 rounded-xl bg-gradient-to-r from-primary to-accent text-white flex items-center justify-center hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="text-center mt-2">
            <span className="text-xs text-muted-foreground">
              FinSecure AI provides personalized advice based on your financial data
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}