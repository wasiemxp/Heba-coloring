import React, { useState, useCallback } from 'react';
import { BookSettings, ColoringPage } from './types';
import StepWizard from './components/StepWizard';
import PageCard from './components/PageCard';
import { generateColoringPage, editColoringPage, generateCoverImage } from './services/geminiService';
import { generateBookPDF } from './utils/pdfGenerator';
import { Download, Sparkles, Printer, ArrowLeft, Settings, X } from 'lucide-react';

const TOTAL_PAGES = 5;

const App: React.FC = () => {
  const [settings, setSettings] = useState<BookSettings | null>(null);
  const [pages, setPages] = useState<ColoringPage[]>([]);
  const [generatedCover, setGeneratedCover] = useState<string | null>(null);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  
  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const startGeneration = useCallback(async (newSettings: BookSettings) => {
    setSettings(newSettings);
    
    // Initialize placeholders
    const newPages: ColoringPage[] = Array.from({ length: TOTAL_PAGES }, (_, i) => ({
      id: `page-${i}`,
      imageUrl: null,
      prompt: newSettings.theme,
      status: 'pending'
    }));
    setPages(newPages);
    setGeneratedCover(null);
    setIsGeneratingCover(true);

    // 1. Generate Cover Image (Parallel)
    generateCoverImage(newSettings.theme, newSettings.style, newSettings.coverPhoto)
      .then(url => {
        setGeneratedCover(url);
        setIsGeneratingCover(false);
      })
      .catch(e => {
        console.error("Cover generation failed", e);
        setIsGeneratingCover(false);
      });

    // 2. Generate Pages (Parallel)
    const generatePromises = newPages.map(async (page, index) => {
      try {
        setPages(current => 
          current.map(p => p.id === page.id ? { ...p, status: 'generating' } : p)
        );

        const imageUrl = await generateColoringPage(
          newSettings.theme,
          newSettings.style,
          index + Date.now(), 
          newSettings.coverPhoto
        );
        
        setPages(current => 
          current.map(p => p.id === page.id ? { ...p, status: 'completed', imageUrl } : p)
        );
      } catch (error) {
        setPages(current => 
          current.map(p => p.id === page.id ? { ...p, status: 'error' } : p)
        );
      }
    });

    await Promise.allSettled(generatePromises);
  }, []);

  const handleEditPage = async (pageId: string, instruction: string) => {
    const page = pages.find(p => p.id === pageId);
    if (!page || !page.imageUrl) return;

    setPages(current => 
      current.map(p => p.id === pageId ? { ...p, status: 'regenerating' } : p)
    );

    try {
      const newImageUrl = await editColoringPage(page.imageUrl, instruction);
      setPages(current => 
        current.map(p => p.id === pageId ? { ...p, status: 'completed', imageUrl: newImageUrl } : p)
      );
    } catch (error) {
       alert("Could not edit image. Please try again.");
       setPages(current => 
        current.map(p => p.id === pageId ? { ...p, status: 'completed' } : p)
      );
    }
  };

  const handleRegeneratePage = async (pageId: string) => {
    if (!settings) return;
    
    setPages(current => 
      current.map(p => p.id === pageId ? { ...p, status: 'regenerating' } : p)
    );

    try {
      const imageUrl = await generateColoringPage(
        settings.theme, 
        settings.style,
        Math.random(), 
        settings.coverPhoto
      );
      setPages(current => 
        current.map(p => p.id === pageId ? { ...p, status: 'completed', imageUrl } : p)
      );
    } catch (error) {
      setPages(current => 
        current.map(p => p.id === pageId ? { ...p, status: 'error' } : p)
      );
    }
  };

  const handleDownload = () => {
    if (settings && pages.every(p => p.status === 'completed')) {
      generateBookPDF({ ...settings, generatedCoverImage: generatedCover }, pages);
    }
  };

  const handleReset = () => {
    if (confirm("Are you sure? This will lose your current pages.")) {
      setSettings(null);
      setPages([]);
      setGeneratedCover(null);
    }
  };

  const updatePrintSettings = (key: 'paperSize' | 'orientation', value: string) => {
    if (settings) {
      // Cast to BookSettings to ensure type safety when updating state
      setSettings({ ...settings, [key]: value } as BookSettings);
    }
  };

  // --- RENDER ---

  if (!settings) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="bg-white border-b-4 border-brand-200 py-6">
          <div className="container mx-auto px-4 flex items-center justify-center gap-3">
             <div className="bg-brand-500 text-white p-2 rounded-lg">
                <Sparkles className="w-6 h-6" />
             </div>
             <h1 className="text-3xl font-comic font-bold text-slate-800">ColorCrafter</h1>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <StepWizard onComplete={startGeneration} />
        </main>
      </div>
    );
  }

  const allDone = pages.every(p => p.status === 'completed');
  const hasErrors = pages.some(p => p.status === 'error');

  return (
    <div className="min-h-screen flex flex-col pb-20">
      {/* Header */}
      <header className="bg-white border-b-4 border-brand-200 py-4 sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={handleReset} className="text-slate-400 hover:text-brand-600 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-comic font-bold text-slate-800 leading-tight">
                {settings.childName}'s Book
              </h1>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">
                Theme: {settings.theme}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded-full transition-colors"
              title="Print Settings"
            >
              <Settings className="w-6 h-6" />
            </button>
            
            <button
              onClick={handleDownload}
              disabled={!allDone || isGeneratingCover}
              className={`
                flex items-center gap-2 px-6 py-2 rounded-full font-bold shadow-lg transition-all
                ${allDone && !isGeneratingCover
                  ? 'bg-brand-500 text-white hover:bg-brand-600 hover:scale-105 cursor-pointer' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
              `}
            >
              <Download className="w-5 h-5" />
              <span className="hidden sm:inline">Download PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Grid Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Progress Indicator */}
        {!allDone && !hasErrors && (
          <div className="mb-8 bg-brand-100 text-brand-700 px-4 py-3 rounded-xl flex items-center justify-center gap-2 font-bold animate-pulse">
            <Sparkles className="w-5 h-5" />
            Creating magic pages... ({pages.filter(p => p.status === 'completed').length}/{TOTAL_PAGES})
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Cover Preview Card */}
          <div className={`aspect-[1/1.4] bg-white rounded-xl shadow-md border-4 border-brand-200 relative flex flex-col overflow-hidden group ${settings.orientation === 'landscape' ? 'aspect-[1.4/1]' : ''}`}>
            <div className="absolute inset-0 bg-brand-50 z-0">
               {/* Background Image logic for preview */}
               {generatedCover ? (
                 <img src={generatedCover} alt="Cover Art" className="w-full h-full object-cover opacity-80" />
               ) : settings.coverPhoto ? (
                 <img src={settings.coverPhoto} alt="Cover Ref" className="w-full h-full object-cover opacity-20 filter blur-sm" />
               ) : null}
            </div>
            
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center p-6 bg-white/60 backdrop-blur-sm m-4 rounded-xl border border-white/50 shadow-inner">
              <h2 className="font-comic font-bold text-3xl text-brand-800 mb-2 drop-shadow-sm">{settings.childName}'s</h2>
              <h3 className="text-xl text-brand-700 mb-6 font-bold">Coloring Book</h3>
              
              {isGeneratingCover ? (
                <div className="w-32 h-32 flex flex-col items-center justify-center text-brand-600 animate-pulse">
                  <Sparkles className="w-8 h-8 mb-2 animate-spin" />
                  <span className="text-xs font-bold">Painting Cover...</span>
                </div>
              ) : generatedCover ? (
                <div className="w-32 h-32 rounded-lg border-4 border-brand-400 overflow-hidden mb-4 bg-white shadow-lg transform group-hover:scale-105 transition-transform">
                   <img src={generatedCover} alt="Final Cover" className="w-full h-full object-cover" />
                </div>
              ) : settings.coverPhoto ? (
                <div className="w-32 h-32 rounded-lg border-4 border-brand-400 overflow-hidden mb-4 bg-white shadow-lg">
                  <img src={settings.coverPhoto} alt="Cover" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-32 h-32 rounded-lg border-4 border-brand-200 border-dashed flex items-center justify-center bg-white/50 mb-4">
                  <span className="text-xs text-slate-500">No Photo</span>
                </div>
              )}
              
              <p className="text-sm font-bold text-slate-700">{settings.theme}</p>
            </div>
            <div className="bg-brand-500 text-white text-xs py-2 text-center font-bold relative z-10">
              COVER PREVIEW
            </div>
          </div>

          {/* Generated Pages */}
          {pages.map((page) => (
            <PageCard 
              key={page.id} 
              page={page} 
              onEdit={handleEditPage} 
              onRegenerate={handleRegeneratePage}
            />
          ))}
        </div>
      </main>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Printer className="w-5 h-5 text-brand-500" /> Print Settings
              </h3>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Paper Size</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => updatePrintSettings('paperSize', 'a4')}
                    className={`py-2 px-4 rounded-lg border-2 font-semibold transition-all ${
                      settings.paperSize === 'a4' 
                        ? 'border-brand-500 bg-brand-50 text-brand-700' 
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    A4
                  </button>
                  <button
                    onClick={() => updatePrintSettings('paperSize', 'letter')}
                    className={`py-2 px-4 rounded-lg border-2 font-semibold transition-all ${
                      settings.paperSize === 'letter' 
                        ? 'border-brand-500 bg-brand-50 text-brand-700' 
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Letter
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Orientation</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => updatePrintSettings('orientation', 'portrait')}
                    className={`py-2 px-4 rounded-lg border-2 font-semibold transition-all ${
                      settings.orientation === 'portrait' 
                        ? 'border-brand-500 bg-brand-50 text-brand-700' 
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Portrait
                  </button>
                  <button
                    onClick={() => updatePrintSettings('orientation', 'landscape')}
                    className={`py-2 px-4 rounded-lg border-2 font-semibold transition-all ${
                      settings.orientation === 'landscape' 
                        ? 'border-brand-500 bg-brand-50 text-brand-700' 
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    Landscape
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsSettingsOpen(false)}
                className="w-full bg-brand-500 text-white font-bold py-3 rounded-xl hover:bg-brand-600 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;