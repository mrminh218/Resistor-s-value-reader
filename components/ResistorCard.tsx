import React, { useState } from 'react';
import { ResistorAnalysis, SearchResult, UploadedImage, BandColor } from '../types';
import { searchResistorInfo } from '../services/geminiService';

interface ResistorCardProps {
  item: UploadedImage;
  onRemove: (id: string) => void;
  onUpdateSearch: (id: string, status: 'searching' | 'success' | 'error', result?: SearchResult) => void;
}

const colorMap: Record<string, string> = {
  black: 'bg-black',
  brown: 'bg-[#8B4513]',
  red: 'bg-red-600',
  orange: 'bg-orange-500',
  yellow: 'bg-yellow-400',
  green: 'bg-green-600',
  blue: 'bg-blue-600',
  violet: 'bg-purple-600',
  purple: 'bg-purple-600', // alias
  grey: 'bg-gray-500',
  gray: 'bg-gray-500', // alias
  white: 'bg-white border border-gray-200',
  gold: 'bg-yellow-600', // Simplified gold
  silver: 'bg-gray-300', // Simplified silver
};

const ResistorCard: React.FC<ResistorCardProps> = ({ item, onRemove, onUpdateSearch }) => {
  const [expanded, setExpanded] = useState(false);

  const handleSearch = async () => {
    if (!item.analysis) return;
    
    onUpdateSearch(item.id, 'searching');
    try {
      const result = await searchResistorInfo(item.analysis.resistanceValue);
      onUpdateSearch(item.id, 'success', result);
      setExpanded(true);
    } catch (e) {
      console.error(e);
      onUpdateSearch(item.id, 'error');
    }
  };

  const getBandColorClass = (colorName: string) => {
    const normalized = colorName.toLowerCase().trim();
    return colorMap[normalized] || 'bg-gray-200';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md">
      <div className="flex flex-col md:flex-row">
        {/* Image Section */}
        <div className="relative w-full md:w-48 h-48 md:h-auto flex-shrink-0 bg-slate-100 flex items-center justify-center overflow-hidden group">
            <img 
              src={item.previewUrl} 
              alt="Resistor" 
              className="w-full h-full object-cover"
            />
            {item.status === 'analyzing' && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center backdrop-blur-sm">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              </div>
            )}
            <button 
                onClick={() => onRemove(item.id)}
                className="absolute top-2 left-2 p-1.5 bg-white/90 rounded-full shadow-sm text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove image"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>

        {/* Content Section */}
        <div className="flex-1 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {item.status === 'success' && item.analysis ? (
                    <span className="flex items-center gap-2">
                      {item.analysis.resistanceValue} 
                      <span className="text-slate-500 font-normal text-sm">{item.analysis.tolerance}</span>
                    </span>
                  ) : item.status === 'analyzing' ? (
                    <span className="text-slate-500 italic">Analyzing resistor...</span>
                  ) : item.status === 'error' ? (
                    <span className="text-red-500">Analysis failed</span>
                  ) : (
                    <span className="text-slate-400">Waiting...</span>
                  )}
                </h3>
              </div>
              {item.analysis && (
                <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                    item.analysis.confidence === 'High' ? 'bg-green-50 text-green-700 border-green-200' :
                    item.analysis.confidence === 'Medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                    'bg-red-50 text-red-700 border-red-200'
                }`}>
                    {item.analysis.confidence} Confidence
                </span>
              )}
            </div>

            {item.status === 'success' && item.analysis && (
              <div className="mt-3">
                {/* Visual Band Representation */}
                <div className="flex items-center gap-1 mb-2">
                    <div className="h-0.5 w-4 bg-gray-400 rounded-l"></div>
                    <div className="flex bg-[#D2B48C] px-1 py-1 rounded-sm gap-0.5 shadow-inner"> 
                        {/* Resistor Body Background (Tan) */}
                        {item.analysis.bands.map((band, idx) => (
                            <div 
                                key={idx} 
                                className={`w-3 h-8 ${getBandColorClass(band)} shadow-sm`} 
                                title={band}
                            ></div>
                        ))}
                    </div>
                    <div className="h-0.5 w-4 bg-gray-400 rounded-r"></div>
                </div>
                
                <p className="text-sm text-slate-600 mb-2">{item.analysis.explanation}</p>
                
                <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                  {item.analysis.bands.map((band, i) => (
                    <span key={i} className="px-2 py-1 bg-slate-100 rounded border border-slate-200 capitalize">
                      {band}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {item.status === 'error' && (
                <p className="text-sm text-red-600 mt-2">{item.error || "Could not identify resistor."}</p>
            )}
          </div>

          {/* Action Bar */}
          {item.status === 'success' && item.analysis && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={handleSearch}
                disabled={item.searchStatus === 'searching'}
                className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
              >
                {item.searchStatus === 'searching' ? (
                    <>
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Researching...
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        Get Datasheet & Pricing
                    </>
                )}
              </button>
              
              {item.searchStatus === 'success' && (
                 <button 
                   onClick={() => setExpanded(!expanded)}
                   className="text-sm text-slate-500 hover:text-slate-800"
                 >
                    {expanded ? 'Hide Info' : 'Show Info'}
                 </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expanded Search Results */}
      {expanded && item.searchResult && (
        <div className="bg-slate-50 border-t border-slate-200 p-5">
           <h4 className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs">G</span>
                Google Search Insights
           </h4>
           <div className="prose prose-sm prose-slate max-w-none mb-4 text-slate-600">
             <p>{item.searchResult.text}</p>
           </div>
           
           {item.searchResult.sources.length > 0 && (
             <div className="flex flex-wrap gap-2">
                {item.searchResult.sources.map((source, idx) => (
                    <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                    >
                        <span className="truncate max-w-[150px]">{source.title}</span>
                        <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </a>
                ))}
             </div>
           )}
        </div>
      )}
    </div>
  );
};

export default ResistorCard;
