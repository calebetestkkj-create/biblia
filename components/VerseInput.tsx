import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface VerseInputProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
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
    <div className="w-full max-w-2xl mx-auto mt-8 mb-12 px-4 print:hidden">
      <div className="text-center mb-8">
        <h2 className="font-serif text-3xl md:text-4xl text-bible-900 mb-4">
          Qual passagem você gostaria de compreender hoje?
        </h2>
        <p className="text-bible-600 max-w-lg mx-auto">
          Digite um versículo (ex: "João 3:16", "Salmo 23") ou um tema bíblico para receber uma explicação detalhada com fontes reais.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-bible-300 to-bible-500 rounded-full blur opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
        <div className="relative flex items-center bg-white rounded-full shadow-xl border border-bible-100 p-2 transition-all focus-within:ring-2 focus-within:ring-bible-400 focus-within:border-transparent">
          <div className="pl-4 text-bible-400">
            <Sparkles size={20} />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ex: Romanos 8:28 ou 'O que a Bíblia diz sobre ansiedade?'"
            className="flex-grow bg-transparent border-none focus:ring-0 px-4 py-3 text-slate-700 placeholder-bible-300 outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`p-3 rounded-full transition-all duration-300 flex items-center justify-center text-white shadow-md
              ${isLoading || !input.trim() 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-bible-600 hover:bg-bible-700 active:scale-95 hover:shadow-lg'
              }`}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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