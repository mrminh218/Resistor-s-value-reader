import React, { useState, useCallback, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import ResistorCard from './components/ResistorCard';
import { UploadedImage, SearchResult } from './types';
import { analyzeResistorImage } from './services/geminiService';

const App: React.FC = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);

  const handleUpload = useCallback(async (files: FileList | File[]) => {
    const newImages: UploadedImage[] = Array.from(files).map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'idle',
      analysis: null,
      searchStatus: 'idle',
      searchResult: null,
    }));

    setImages((prev) => [...newImages, ...prev]);

    // Process each image sequentially (or paralleled, but sequentially is safer for rate limits)
    // We will fire them off in parallel but they manage their own state.
    newImages.forEach(async (img) => {
      // Set status to analyzing
      setImages((prev) => 
        prev.map((item) => item.id === img.id ? { ...item, status: 'analyzing' } : item)
      );

      try {
        const result = await analyzeResistorImage(img.file);
        setImages((prev) => 
          prev.map((item) => 
            item.id === img.id 
              ? { ...item, status: 'success', analysis: result } 
              : item
          )
        );
      } catch (error) {
        console.error("Analysis failed for", img.file.name, error);
        setImages((prev) => 
          prev.map((item) => 
            item.id === img.id 
              ? { ...item, status: 'error', error: "Failed to read resistor. Please try a clearer photo." } 
              : item
          )
        );
      }
    });
  }, []);

  const handleRemove = useCallback((id: string) => {
    setImages((prev) => {
      const target = prev.find(i => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const handleUpdateSearch = useCallback((id: string, status: 'searching' | 'success' | 'error', result?: SearchResult) => {
    setImages(prev => prev.map(item => {
        if (item.id !== id) return item;
        return {
            ...item,
            searchStatus: status,
            searchResult: result || item.searchResult
        };
    }));
  }, []);

  // Handle global paste events
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles: File[] = [];
      // items is a DataTransferItemList, not an array, but we can iterate
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            pastedFiles.push(file);
          }
        }
      }

      if (pastedFiles.length > 0) {
        handleUpload(pastedFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [handleUpload]);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">Resistor Reader <span className="text-indigo-600">AI</span></h1>
            </div>
            
            <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="text-xs font-medium text-slate-500 hover:text-indigo-600">
                Powered by Gemini 3
            </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Intro / Empty State */}
        {images.length === 0 && (
            <div className="text-center mb-10">
                <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl mb-4">
                    Identify resistors instantly.
                </h2>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
                    Upload photos of 4, 5, or 6-band resistors. Our advanced AI vision model reads the bands, calculates the value, and finds datasheets for you.
                </p>
            </div>
        )}

        {/* Upload Section */}
        <div className="mb-10">
            <ImageUploader onUpload={handleUpload} />
        </div>

        {/* Results List */}
        <div className="space-y-6">
            {images.length > 0 && (
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                        Results ({images.length})
                    </h3>
                    <button 
                        onClick={() => setImages([])}
                        className="text-sm text-red-500 hover:text-red-700 font-medium"
                    >
                        Clear All
                    </button>
                </div>
            )}

            {images.map((item) => (
                <ResistorCard 
                    key={item.id} 
                    item={item} 
                    onRemove={handleRemove}
                    onUpdateSearch={handleUpdateSearch}
                />
            ))}
        </div>
      </main>

      {/* Sticky Mobile Add Button (Visible only on small screens when scrolled) */}
      <div className="fixed bottom-6 right-6 md:hidden z-10">
         <label htmlFor="file-upload" className="flex items-center justify-center w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-colors cursor-pointer">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
         </label>
      </div>

    </div>
  );
};

export default App;