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
    // Verify if protocol is http or https to avoid "Invalid URL" error with blob: protocols
    const isValidProtocol = currentUrl.startsWith('http:') || currentUrl.startsWith('https:');
    
    let urlToShare = currentUrl;

    // If valid protocol and query param missing (e.g. due to failed pushState), append it manually
    if (isValidProtocol && !urlToShare.includes('q=')) {
         const separator = urlToShare.includes('?') ? '&' : '?';
         urlToShare = `${urlToShare}${separator}q=${encodeURIComponent(query)}`;
    }

    const baseText = `Confira este estudo bíblico sobre "${query}" gerado por IA: \n\n${data.text.slice(0, 150)}...`;
    
    // Construct share data object
    const shareData: ShareData = {
      title: `BiblioLens AI - ${query}`,
      text: baseText,
    };

    if (isValidProtocol) {
        shareData.url = urlToShare;
        // Update text to contextually invite clicking the link
        shareData.text = `${baseText}\n\nLeia completo em:`;
    }

    try {
      // navigator.canShare is safer to check before calling share
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        setShared(true);
      } else {
        throw new Error("Web Share API not supported or data invalid");
      }
    } catch (err) {
      console.log('Share API skipped or failed, falling back to clipboard', err);
      // Fallback to clipboard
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
    
    // Reset indicators after delay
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
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 animate-fade-in-up">
      
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-bible-100 overflow-hidden print:shadow-none print:border-0">
          <div className="bg-bible-50/50 border-b border-bible-100 px-6 py-4 flex items-center justify-between print:bg-transparent print:border-b-2 print:border-black">
            <div className="flex items-center gap-2">
              <Book size={18} className="text-bible-600 print:hidden" />
              <h3 className="font-serif font-bold text-bible-900 print:text-black print:text-xl">Exposição Bíblica: <span className="font-normal italic">{query}</span></h3>
            </div>

            {/* Action Buttons (Hidden on Print) */}
            <div className="flex gap-2 print:hidden">
               <button 
                onClick={handleShare}
                className="p-2 text-bible-600 hover:bg-bible-100 rounded-full transition-colors relative group"
                title="Compartilhar"
              >
                {shared || copied ? <Check size={18} /> : <Share2 size={18} />}
                {copied && (
                   <span className="absolute -top-8 right-0 bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">Link copiado!</span>
                )}
              </button>

              <div className="relative" ref={downloadMenuRef}>
                <button 
                  onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                  className={`p-2 text-bible-600 hover:bg-bible-100 rounded-full transition-colors ${showDownloadMenu ? 'bg-bible-100' : ''}`}
                  title="Baixar / Imprimir"
                >
                  <Download size={18} />
                </button>

                {/* Download Menu Dropdown */}
                {showDownloadMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-bible-100 py-1 z-20 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                    <button 
                      onClick={handleDownloadTxt}
                      className="w-full text-left px-4 py-3 text-sm text-bible-800 hover:bg-bible-50 flex items-center gap-3 transition-colors border-b border-slate-50"
                    >
                      <FileText size={16} className="text-bible-500" />
                      <span>Baixar Texto (.txt)</span>
                    </button>
                    <button 
                      onClick={handlePrintPDF}
                      className="w-full text-left px-4 py-3 text-sm text-bible-800 hover:bg-bible-50 flex items-center gap-3 transition-colors"
                    >
                      <Printer size={16} className="text-bible-500" />
                      <span>Imprimir / PDF</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-6 md:p-8 prose prose-slate prose-headings:font-serif prose-headings:text-bible-900 prose-a:text-bible-600 prose-strong:text-bible-800 max-w-none print:prose-sm print:text-black print:p-0 print:pt-4">
            <ReactMarkdown
               components={{
                h1: ({node, ...props}) => <h3 className="text-xl font-bold mt-4 mb-2 print:text-black" {...props} />,
                h2: ({node, ...props}) => <h3 className="text-lg font-bold mt-4 mb-2 print:text-black" {...props} />,
                h3: ({node, ...props}) => <h4 className="text-md font-bold mt-3 mb-1 print:text-black" {...props} />,
                strong: ({node, ...props}) => <strong className="text-bible-800 font-semibold print:text-black" {...props} />,
                li: ({node, ...props}) => <li className="my-1 text-justify" {...props} />,
                p: ({node, ...props}) => <p className="leading-relaxed text-justify mb-4" {...props} />,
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
        <div className="bg-white rounded-xl shadow-sm border border-bible-100 p-5 sticky top-24 print:static print:shadow-none print:border-t print:border-black print:p-0 print:mt-4">
          <h4 className="font-serif font-bold text-slate-800 mb-4 flex items-center gap-2 print:text-black">
            <ExternalLink size={16} className="text-bible-500 print:hidden" />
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
                    className="block group p-3 rounded-lg border border-slate-100 hover:border-bible-200 hover:bg-bible-50 transition-all print:border-0 print:p-0 print:hover:bg-transparent"
                  >
                    <p className="text-sm font-medium text-bible-900 line-clamp-2 group-hover:text-bible-700 print:text-black print:underline">
                      {source.web?.title || "Fonte desconhecida"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 truncate print:text-gray-600 print:text-[10px]">
                      {source.web?.uri}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-slate-500 bg-slate-50 p-4 rounded-lg italic print:bg-transparent print:p-0 print:text-gray-600">
              Nenhuma fonte externa específica foi citada diretamente, mas a análise foi baseada em conhecimento teológico geral.
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 print:hidden">
             <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                <Info size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-700 leading-relaxed">
                  As explicações são geradas por IA com base em dados teológicos. Sempre verifique com sua liderança espiritual ou Bíblia de estudo pessoal.
                </p>
             </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ResultCard;