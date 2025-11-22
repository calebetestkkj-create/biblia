import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import VerseInput from './components/VerseInput';
import ResultCard from './components/ResultCard';
import { analyzeVerse } from './services/geminiService';
import { AnalysisResult, LoadingState } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentQuery, setCurrentQuery] = useState<string>('');
  
  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    // Check system preference or default to false
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return true;
    }
    return false;
  });

  // Ref to scroll to results
  const resultsRef = useRef<HTMLDivElement>(null);

  // Initialize from URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get('q');
    if (queryParam) {
      handleSearch(queryParam);
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleSearch = async (query: string) => {
    setLoadingState(LoadingState.LOADING);
    setErrorMsg(null);
    setResult(null);
    setCurrentQuery(query);

    // Update URL for sharing
    try {
      const newUrl = `${window.location.pathname}?q=${encodeURIComponent(query)}`;
      window.history.pushState({ path: newUrl }, '', newUrl);
    } catch (e) {
      console.debug('Could not update URL history:', e);
    }

    try {
      const data = await analyzeVerse(query);
      setResult(data);
      setLoadingState(LoadingState.SUCCESS);
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      setLoadingState(LoadingState.ERROR);
      setErrorMsg("Ocorreu um erro ao consultar a sabedoria bíblica. Por favor, tente novamente mais tarde.");
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-night-950 text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20">
        <Header isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

        <main className="flex-grow flex flex-col items-center w-full">
          
          {/* Hero / Input Section */}
          <div className="w-full bg-white dark:bg-night-900 border-b border-bible-100 dark:border-white/10 pb-8 pt-4 shadow-sm dark:shadow-lg print:hidden transition-colors duration-300">
             <VerseInput 
               onSearch={handleSearch} 
               isLoading={loadingState === LoadingState.LOADING}
               isDarkMode={isDarkMode}
             />
             
             {/* Suggestions */}
             {loadingState === LoadingState.IDLE && (
               <div className="max-w-2xl mx-auto px-4 flex flex-wrap justify-center gap-2">
                 {['Filipenses 4:13', 'Salmo 23', 'O Sermão da Montanha', 'Amor ágape'].map((s) => (
                   <button 
                     key={s}
                     onClick={() => handleSearch(s)}
                     className="px-3 py-1.5 text-xs font-medium rounded-full border transition-all
                       text-bible-700 bg-bible-50 border-bible-100 hover:bg-bible-100
                       dark:text-gold-300 dark:bg-night-800 dark:border-white/10 dark:hover:bg-night-700 dark:hover:border-gold-500/50"
                   >
                     {s}
                   </button>
                 ))}
               </div>
             )}
          </div>

          {/* Error State */}
          {loadingState === LoadingState.ERROR && (
            <div className="mt-12 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-300 max-w-md animate-pulse print:hidden">
              <AlertCircle size={24} />
              <p>{errorMsg}</p>
            </div>
          )}

          {/* Loading State Placeholder */}
          {loadingState === LoadingState.LOADING && (
            <div className="mt-16 flex flex-col items-center animate-pulse print:hidden">
              <div className="w-16 h-16 border-4 border-bible-200 dark:border-night-800 border-t-bible-600 dark:border-t-gold-500 rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(223,161,47,0.3)]"></div>
              <p className="text-bible-800 dark:text-gold-400 font-medium font-serif text-lg">Pesquisando nas escrituras...</p>
              <p className="text-sm text-bible-500 dark:text-slate-400 mt-2">Consultando referências históricas e teológicas</p>
            </div>
          )}

          {/* Results Area */}
          <div ref={resultsRef} className="w-full mt-8">
            {loadingState === LoadingState.SUCCESS && result && (
              <ResultCard data={result} query={currentQuery} />
            )}
          </div>
        </main>

        <footer className="py-8 text-center text-slate-400 dark:text-slate-600 text-sm border-t border-slate-200 dark:border-white/5 mt-auto print:hidden">
          <p className="flex items-center justify-center gap-2">
            <span>© {new Date().getFullYear()} BiblioLens AI</span>
            <span className="w-1 h-1 rounded-full bg-bible-300 dark:bg-gold-800"></span>
            <span>Estudos Bíblicos com Inteligência</span>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;