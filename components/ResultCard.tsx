import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { AnalysisResult, GroundingChunk } from '../types';
import { ExternalLink, Book, Info, Share2, Download, Check, FileText, Printer } from 'lucide-react';

interface ResultCardProps {
  data: AnalysisResult;
  query: string;
}

const ResultCard: React.FC<ResultCardProps> = ({ data, query }) => {
  const [shared, setShared] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Helper to deduplicate links based on URI
  const uniqueSources = data.groundingMetadata?.groundingChunks?.reduce((acc: GroundingChunk[], current) => {
    const x = acc.find(item => item.web?.uri === current.web?.uri);
    if (!x && current.web) {
      return acc.concat([current]);
    }
    return acc;
  }, []) || [];

  const handleShare = async () => {
    const currentUrl = window.location.href;
    const isValidProtocol = currentUrl.startsWith('http:') || currentUrl.startsWith('https:');
    
    let urlToShare = currentUrl;

    if (isValidProtocol && !urlToShare.includes('q=')) {
         const separator = urlToShare.includes('?') ? '&' : '?';
         urlToShare = `${urlToShare}${separator}q=${encodeURIComponent(query)}`;
    }

    const baseText = `Confira este estudo bíblico sobre "${query}" gerado por IA: \n\n${data.text.slice(0, 150)}...`;
    
    const shareData: ShareData = {
      title: `BiblioLens AI - ${query}`,
      text: baseText,
    };

    if (isValidProtocol) {
        shareData.url = urlToShare;
        shareData.text = `${baseText}\n\nLeia completo em:`;
    }

    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        setShared(true);
      } else {
        throw new Error("Web Share API not supported or data invalid");
      }
    } catch (err) {
      console.log('Share API skipped or failed, falling back to clipboard', err);
      try {
        const textToCopy = isValidProtocol 
            ? `${shareData.text} ${urlToShare}` 
            : baseText;
            
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
      } catch (clipboardErr) {
        console.error('Clipboard fallback failed:', clipboardErr);
      }
    }
    
    setTimeout(() => {
      setShared(false);
      setCopied(false);
    }, 2000);
  };

  const handleDownloadTxt = () => {
    const sourcesText = uniqueSources.length > 0 
      ? uniqueSources.map(s => `- ${s.web?.title || 'Fonte sem título'}: ${s.web?.uri}`).join('\n')
      : "Nenhuma fonte específica citada.";

    const content = [
      `BIBLIOLENS AI - ESTUDO BÍBLICO`,
      `================================`,
      `Tema: ${query}`,
      `Data: ${new Date().toLocaleDateString()}`,
      `\n--------------------------------\n`,
      data.text,
      `\n--------------------------------\n`,
      `FONTES DE ESTUDO:`,
      sourcesText,
      `\n================================`,
      `Gerado por BiblioLens AI`
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bibliolens-estudo-${query.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  };

  const handlePrintPDF = () => {
    window.print();
    setShowDownloadMenu(false);
  };

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 animate-fade-in-up pb-12">
      
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white dark:bg-night-900 rounded-2xl shadow-lg dark:shadow-none border border-bible-100 dark:border-white/10 overflow-hidden print:shadow-none print:border-0 transition-colors duration-300">
          
          {/* Card Header */}
          <div className="bg-bible-50/50 dark:bg-night-950/50 border-b border-bible-100 dark:border-white/10 px-6 py-5 flex items-center justify-between print:bg-transparent print:border-b-2 print:border-black">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-bible-100 dark:bg-gold-500/10 rounded-md print:hidden">
                <Book size={18} className="text-bible-600 dark:text-gold-500" />
              </div>
              <h3 className="font-serif font-bold text-bible-900 dark:text-gold-100 print:text-black print:text-xl leading-snug">
                <span className="block text-xs font-sans font-normal text-bible-500 dark:text-gold-400/70 uppercase tracking-wider mb-0.5">Exposição Bíblica</span>
                {query}
              </h3>
            </div>

            {/* Action Buttons (Hidden on Print) */}
            <div className="flex gap-1 print:hidden">
               <button 
                onClick={handleShare}
                className="p-2 text-bible-600 dark:text-slate-400 hover:text-bible-800 dark:hover:text-white hover:bg-bible-100 dark:hover:bg-white/5 rounded-full transition-all relative"
                title="Compartilhar"
              >
                {shared || copied ? <Check size={18} className="text-green-600 dark:text-green-400" /> : <Share2 size={18} />}
              </button>

              <div className="relative" ref={downloadMenuRef}>
                <button 
                  onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                  className={`p-2 text-bible-600 dark:text-slate-400 hover:text-bible-800 dark:hover:text-white hover:bg-bible-100 dark:hover:bg-white/5 rounded-full transition-all ${showDownloadMenu ? 'bg-bible-100 dark:bg-white/10 text-bible-900 dark:text-white' : ''}`}
                  title="Baixar / Imprimir"
                >
                  <Download size={18} />
                </button>

                {/* Download Menu Dropdown */}
                {showDownloadMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-night-800 rounded-xl shadow-2xl border border-bible-100 dark:border-white/10 py-1 z-20 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-white/5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Opções
                    </div>
                    <button 
                      onClick={handleDownloadTxt}
                      className="w-full text-left px-4 py-3 text-sm text-bible-800 dark:text-slate-200 hover:bg-bible-50 dark:hover:bg-white/5 flex items-center gap-3 transition-colors"
                    >
                      <FileText size={16} className="text-bible-500 dark:text-gold-500" />
                      <span>Baixar Texto (.txt)</span>
                    </button>
                    <button 
                      onClick={handlePrintPDF}
                      className="w-full text-left px-4 py-3 text-sm text-bible-800 dark:text-slate-200 hover:bg-bible-50 dark:hover:bg-white/5 flex items-center gap-3 transition-colors"
                    >
                      <Printer size={16} className="text-bible-500 dark:text-gold-500" />
                      <span>Imprimir / PDF</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-6 md:p-8 
              prose prose-slate max-w-none 
              prose-headings:font-serif prose-headings:text-bible-900 
              prose-a:text-bible-600 prose-a:no-underline hover:prose-a:underline
              prose-strong:text-bible-800 prose-strong:font-bold
              dark:prose-invert 
              dark:prose-headings:text-gold-100 
              dark:prose-p:text-slate-300
              dark:prose-strong:text-gold-400
              dark:prose-a:text-gold-400
              print:prose-sm print:text-black print:p-0 print:pt-4">
            <ReactMarkdown
               components={{
                h1: ({node, ...props}) => <h3 className="text-xl font-bold mt-6 mb-3 pb-2 border-b border-bible-100 dark:border-white/10 print:text-black print:border-black" {...props} />,
                h2: ({node, ...props}) => <h3 className="text-lg font-bold mt-5 mb-2 text-bible-800 dark:text-gold-200 print:text-black" {...props} />,
                h3: ({node, ...props}) => <h4 className="text-md font-bold mt-4 mb-1 text-bible-700 dark:text-gold-300 print:text-black" {...props} />,
                li: ({node, ...props}) => <li className="my-1 text-justify marker:text-bible-400 dark:marker:text-gold-600" {...props} />,
                p: ({node, ...props}) => <p className="leading-7 text-justify mb-4 text-slate-700 dark:text-slate-300" {...props} />,
                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-bible-300 dark:border-gold-600 bg-bible-50 dark:bg-gold-500/5 pl-4 py-1 rounded-r italic" {...props} />
              }}
            >
              {data.text}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      {/* Sidebar / Sources Column */}
      <div className="lg:col-span-1 space-y-6 print:break-inside-avoid">
        {/* Sources Card */}
        <div className="bg-white dark:bg-night-900 rounded-xl shadow-sm dark:shadow-none border border-bible-100 dark:border-white/10 p-5 sticky top-24 print:static print:shadow-none print:border-t print:border-black print:p-0 print:mt-4 transition-colors duration-300">
          <h4 className="font-serif font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 print:text-black text-sm uppercase tracking-wider border-b border-bible-50 dark:border-white/5 pb-2">
            <ExternalLink size={14} className="text-bible-500 dark:text-gold-500 print:hidden" />
            Fontes de Estudo
          </h4>
          
          {uniqueSources.length > 0 ? (
            <ul className="space-y-3 print:space-y-1">
              {uniqueSources.map((source, idx) => (
                <li key={idx}>
                  <a 
                    href={source.web?.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block group p-3 rounded-lg border border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5 hover:border-bible-200 dark:hover:border-gold-500/30 hover:bg-white dark:hover:bg-night-800 transition-all print:border-0 print:p-0 print:hover:bg-transparent shadow-sm hover:shadow-md"
                  >
                    <p className="text-sm font-medium text-bible-900 dark:text-gold-100 line-clamp-2 group-hover:text-bible-700 dark:group-hover:text-gold-400 print:text-black print:underline">
                      {source.web?.title || "Fonte desconhecida"}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate print:text-gray-600 print:text-[10px] font-mono opacity-80">
                      {source.web?.uri}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/5 p-4 rounded-lg italic print:bg-transparent print:p-0 print:text-gray-600 border border-dashed border-slate-200 dark:border-white/10">
              Nenhuma fonte externa específica foi citada diretamente.
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 print:hidden">
             <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-500/20 rounded-lg">
                <Info size={16} className="text-blue-500 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                  As explicações são geradas por IA. Verifique sempre com sua Bíblia.
                </p>
             </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ResultCard;