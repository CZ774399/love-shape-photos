import React, { useState, useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { Upload, Sparkles, Download, Trash2, RefreshCcw } from 'lucide-react';
import { AlbumImage } from './types';
import { arrangeImagesWithGemini } from './services/geminiService';
import HeartGrid from './components/HeartGrid';

const TOTAL_SLOTS = 15;

export default function App() {
  const [images, setImages] = useState<(AlbumImage | null)[]>(Array(TOTAL_SLOTS).fill(null));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Explicitly cast to File[] to avoid 'unknown' type inference issues
      const newFiles = Array.from(e.target.files) as File[];
      const availableSlots = images.filter(img => img === null).length;
      
      if (newFiles.length > availableSlots) {
        setError(`You only have ${availableSlots} empty slots left.`);
        // Still add what we can
      } else {
        setError(null);
      }

      const newImages = [...images];
      let fileIndex = 0;

      for (let i = 0; i < newImages.length && fileIndex < newFiles.length; i++) {
        if (newImages[i] === null) {
          const file = newFiles[fileIndex];
          newImages[i] = {
            id: crypto.randomUUID(),
            file,
            previewUrl: URL.createObjectURL(file)
          };
          fileIndex++;
        }
      }
      setImages(newImages);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAICuratedArrange = async () => {
    const filledImages = images.filter((img): img is AlbumImage => img !== null);
    
    if (filledImages.length < 5) {
      setError("Upload at least 5 images for AI arrangement to be effective.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const files = filledImages.map(img => img.file);
      const newIndices = await arrangeImagesWithGemini(files);
      
      // Reconstruct the array based on new indices
      const reorderedImages = new Array(TOTAL_SLOTS).fill(null);
      
      // We map the subset of filled images to the first N slots based on AI order,
      // or distribute them? The prompt asks for order. 
      // Let's assume we just re-order the filled ones and place them sequentially 
      // or keep empty slots empty if that's preferred.
      // For simplicity, let's pack them tight from index 0.
      
      newIndices.forEach((originalIndex, newPosition) => {
         if (newPosition < reorderedImages.length) {
             reorderedImages[newPosition] = filledImages[originalIndex];
         }
      });

      // If we had empty slots before, they remain at the end
      setImages(reorderedImages);

    } catch (err: any) {
      console.error(err);
      setError("AI Arrangement failed. Please check your API Key or try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDrop = (sourceIndex: number, targetIndex: number) => {
    const newImages = [...images];
    const temp = newImages[sourceIndex];
    newImages[sourceIndex] = newImages[targetIndex];
    newImages[targetIndex] = temp;
    setImages(newImages);
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    // Revoke URL to avoid memory leaks
    if (newImages[index]?.previewUrl) {
      URL.revokeObjectURL(newImages[index]!.previewUrl);
    }
    newImages[index] = null;
    setImages(newImages);
  };

  const clearAll = () => {
    images.forEach(img => {
       if (img?.previewUrl) URL.revokeObjectURL(img.previewUrl);
    });
    setImages(Array(TOTAL_SLOTS).fill(null));
    setError(null);
  };

  const downloadGrid = async () => {
    if (!gridRef.current) return;
    
    try {
      const canvas = await html2canvas(gridRef.current, {
        scale: 2, // Higher resolution
        backgroundColor: null,
        useCORS: true
      });
      
      const link = document.createElement('a');
      link.download = 'heart-albums.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Download failed", err);
      setError("Failed to generate image download.");
    }
  };

  const filledCount = images.filter(i => i !== null).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center py-12 px-4 selection:bg-purple-500/30">
      
      {/* Header */}
      <div className="text-center mb-10 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-300 via-purple-300 to-indigo-300 mb-4">
          HeartGrid AI
        </h1>
        <p className="text-zinc-400">
          Upload 15 album covers. Drag to rearrange, or let Gemini AI sort them by color gradient.
        </p>
      </div>

      {/* Main Action Area */}
      <div className="flex flex-col lg:flex-row gap-12 items-start justify-center w-full max-w-6xl">
        
        {/* Controls */}
        <div className="w-full lg:w-1/3 flex flex-col gap-6 order-2 lg:order-1">
          
          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
              <Upload size={20} /> Upload Images
            </h2>
            <input 
              type="file" 
              multiple 
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              ref={fileInputRef}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 px-4 border-2 border-dashed border-zinc-700 rounded-xl hover:border-pink-500/50 hover:bg-zinc-800/50 transition-all text-zinc-400 hover:text-white flex flex-col items-center gap-2"
            >
              <span className="font-medium">Click to select files</span>
              <span className="text-xs text-zinc-500">{filledCount} / {TOTAL_SLOTS} slots filled</span>
            </button>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl backdrop-blur-sm space-y-4">
            <h2 className="text-xl font-semibold mb-2 text-white flex items-center gap-2">
              <Sparkles size={20} className="text-purple-400" /> AI Magic
            </h2>
            
            <button 
              onClick={handleAICuratedArrange}
              disabled={isAnalyzing || filledCount < 2}
              className={`
                w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all
                ${isAnalyzing 
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-lg shadow-purple-900/20'
                }
              `}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCcw className="animate-spin" size={18} /> Analyzing Colors...
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Smart Arrange by Color
                </>
              )}
            </button>
             <p className="text-xs text-zinc-500 leading-relaxed">
              Uses Google Gemini 2.5 Flash to analyze visuals and create a pleasing gradient or pattern.
            </p>
          </div>

          <div className="flex gap-3">
             <button 
              onClick={downloadGrid}
              className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Download size={18} /> Save Image
            </button>
             <button 
              onClick={clearAll}
              className="px-4 bg-zinc-800 hover:bg-red-900/30 hover:text-red-400 text-zinc-400 rounded-xl transition-colors"
              title="Clear All"
            >
              <Trash2 size={18} />
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-900/20 border border-red-900/50 text-red-300 rounded-xl text-sm">
              {error}
            </div>
          )}

        </div>

        {/* The Grid Canvas */}
        <div className="w-full lg:w-auto flex flex-col items-center order-1 lg:order-2">
           <HeartGrid 
             ref={gridRef}
             images={images} 
             onDrop={handleDrop}
             onRemove={removeImage}
           />
           <p className="mt-6 text-zinc-500 text-sm text-center max-w-md">
             Tip: You can drag and drop images directly on the grid to swap their positions manually.
           </p>
        </div>

      </div>
    </div>
  );
}