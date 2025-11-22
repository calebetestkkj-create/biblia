import React from 'react';
import { BookOpen, Search } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="w-full bg-white/80 backdrop-blur-md border-b border-bible-200 sticky top-0 z-50 print:hidden">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-bible-100 rounded-lg text-bible-800">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-bible-900 leading-tight">
              BiblioLens AI
            </h1>
            <p className="text-xs text-bible-600 font-medium">Estudos Bíblicos Inteligentes</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-2 text-sm text-bible-600 bg-bible-50 px-3 py-1 rounded-full border border-bible-100">
          <Search size={14} />
          <span>Pesquisa em tempo real ativada</span>
        </div>
      </div>
    </header>
  );
};

export default Header;