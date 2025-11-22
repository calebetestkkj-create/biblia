import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface VerseInputProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  isDarkMode?: boolean;
}

const VerseInput: React.FC<VerseInputProps> = ({ onSearch, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSearch(input);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 mb-10 px-4 print:hidden">
      <div className="text-center mb-8">
        <h2 className="font-serif text-3xl md:text-4xl text-bible-900 dark:text-white mb-4 tracking-tight">
          Qual passagem você gostaria de <span className="text-bible-600 dark:text-gold-400 relative whitespace-nowrap">
             compreender
             <span className="absolute bottom-1 left-0 w-full h-1 bg-bible-200 dark:bg-gold-600/30 rounded-full -z-10 transform -rotate-1"></span>
          </span> hoje?
        </h2>
        <p className="text-bible-600 dark:text-slate-400 max-w-lg mx-auto text-lg leading-relaxed">
          Digite um versículo ou um tema bíblico para receber uma explicação detalhada com fontes reais.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="relative group">
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-bible-300 to-bible-500 dark:from-gold-600 dark:to-bible-600 rounded-full blur opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-50 transition-opacity duration-700"></div>
        
        <div className="relative flex items-center bg-white dark:bg-night-950 rounded-full shadow-xl border border-bible-100 dark:border-gold-500/30 p-2 transition-all focus-within:ring-4 focus-within:ring-bible-100 dark:focus-within:ring-gold-500/20 focus-within:border-bible-300 dark:focus-within:border-gold-500/50">
          <div className="pl-4 text-bible-400 dark:text-gold-500 animate-pulse">
            <Sparkles size={20} />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ex: Romanos 8:28 ou 'O que a Bíblia diz sobre ansiedade?'"
            className="flex-grow bg-transparent border-none focus:ring-0 px-4 py-3 text-slate-700 dark:text-slate-100 placeholder-bible-300 dark:placeholder-slate-600 outline-none text-lg"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`p-3 rounded-full transition-all duration-300 flex items-center justify-center text-white shadow-md
              ${isLoading || !input.trim() 
                ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed text-slate-500' 
                : 'bg-gradient-to-br from-bible-600 to-bible-700 dark:from-gold-500 dark:to-gold-700 hover:shadow-lg hover:scale-105 active:scale-95 text-white dark:text-night-950'
              }`}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white dark:border-t-night-900 rounded-full animate-spin" />
            ) : (
              <Send size={20} className="ml-0.5" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VerseInput;