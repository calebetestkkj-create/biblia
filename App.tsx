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
      // Ignore history errors in restricted environments (like blob URLs)
      console.debug('Could not update URL history:', e);
    }

    try {
      const data = await analyzeVerse(query);
      setResult(data);
      setLoadingState(LoadingState.SUCCESS);
      
      // Small timeout to allow render before scrolling
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      setLoadingState(LoadingState.ERROR);
      setErrorMsg("Ocorreu um erro ao consultar a sabedoria bíblica. Por favor, tente novamente mais tarde.");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-20">
      <Header />

      <main className="flex-grow flex flex-col items-center w-full">
        
        {/* Hero / Input Section */}
        <div className="w-full bg-white border-b border-bible-100 pb-8 pt-4 shadow-sm print:hidden">
           <VerseInput 
             onSearch={handleSearch} 
             isLoading={loadingState === LoadingState.LOADING} 
           />
           
           {/* Suggestions */}
           {loadingState === LoadingState.IDLE && (
             <div className="max-w-2xl mx-auto px-4 flex flex-wrap justify-center gap-2">
               {['Filipenses 4:13', 'Salmo 23', 'O Sermão da Montanha', 'Amor ágape'].map((s) => (
                 <button 
                   key={s}
                   onClick={() => handleSearch(s)}
                   className="px-3 py-1.5 text-xs font-medium text-bible-700 bg-bible-50 rounded-full hover:bg-bible-100 transition-colors border border-bible-100"
                 >
                   {s}
                 </button>
               ))}
             </div>
           )}
        </div>

        {/* Error State */}
        {loadingState === LoadingState.ERROR && (
          <div className="mt-12 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 max-w-md animate-pulse print:hidden">
            <AlertCircle size={24} />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Loading State Placeholder */}
        {loadingState === LoadingState.LOADING && (
          <div className="mt-16 flex flex-col items-center animate-pulse print:hidden">
            <div className="w-16 h-16 border-4 border-bible-200 border-t-bible-600 rounded-full animate-spin mb-4"></div>
            <p className="text-bible-800 font-medium font-serif">Pesquisando nas escrituras...</p>
            <p className="text-sm text-bible-500 mt-2">Consultando referências históricas e teológicas</p>
          </div>
        )}

        {/* Results Area */}
        <div ref={resultsRef} className="w-full mt-8">
          {loadingState === LoadingState.SUCCESS && result && (
            <ResultCard data={result} query={currentQuery} />
          )}
        </div>
      </main>

      <footer className="py-6 text-center text-slate-400 text-sm border-t border-slate-200 mt-auto print:hidden">
        <p>© {new Date().getFullYear()} BiblioLens AI. Desenvolvido com Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;