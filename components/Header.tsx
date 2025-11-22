import React from 'react';
import { BookOpen, Search, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ isDarkMode, toggleTheme }) => {
  return (
    <header className="w-full bg-white/80 dark:bg-night-950/80 backdrop-blur-md border-b border-bible-200 dark:border-white/10 sticky top-0 z-50 print:hidden transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-bible-100 dark:bg-gold-500/20 rounded-lg text-bible-800 dark:text-gold-400 transition-colors">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-bible-900 dark:text-gold-100 leading-tight tracking-tight">
              BiblioLens <span className="text-bible-500 dark:text-gold-500">AI</span>
            </h1>
            <p className="text-xs text-bible-600 dark:text-bible-200 font-medium tracking-wide">Estudos Bíblicos Inteligentes</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-sm text-bible-600 dark:text-slate-300 bg-bible-50 dark:bg-night-800 px-3 py-1 rounded-full border border-bible-100 dark:border-white/10 shadow-sm">
            <Search size={14} className="dark:text-gold-500" />
            <span>Pesquisa em tempo real</span>
          </div>

          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full text-bible-600 dark:text-gold-400 hover:bg-bible-100 dark:hover:bg-night-800 transition-all duration-300 hover:rotate-12 focus:outline-none focus:ring-2 focus:ring-gold-500/50"
            title={isDarkMode ? "Modo Claro" : "Modo Escuro"}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;