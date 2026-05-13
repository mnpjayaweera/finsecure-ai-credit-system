import { useLanguage } from '../context/LanguageContext';
import { motion } from 'motion/react';

export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <motion.button
      onClick={toggleLanguage}
      whileTap={{ scale: 0.95 }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border hover:bg-accent/10 transition-all text-sm font-semibold"
      title="Toggle Language"
    >
      <span className="text-base">🌐</span>
      <span className={language === 'en' ? 'text-primary' : 'text-muted-foreground'}>EN</span>
      <span className="text-muted-foreground">/</span>
      <span className={language === 'si' ? 'text-primary' : 'text-muted-foreground'}>සිං</span>
    </motion.button>
  );
}