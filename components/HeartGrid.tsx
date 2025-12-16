import React, { forwardRef } from 'react';
import { GRID_LAYOUT, AlbumImage } from '../types';
import { Upload } from 'lucide-react';

interface HeartGridProps {
  images: (AlbumImage | null)[];
  onDrop: (dragIndex: number, hoverIndex: number) => void;
  onRemove: (index: number) => void;
}

const HeartGrid = forwardRef<HTMLDivElement, HeartGridProps>(({ images, onDrop, onRemove }, ref) => {
  
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndexStr = e.dataTransfer.getData("text/plain");
    if (sourceIndexStr) {
      const sourceIndex = parseInt(sourceIndexStr, 10);
      onDrop(sourceIndex, targetIndex);
    }
  };

  return (
    <div 
      ref={ref}
      className="relative bg-zinc-200 p-8 rounded-xl shadow-2xl w-full max-w-[600px] aspect-square flex flex-col items-center justify-center overflow-hidden"
    >
      <div className="absolute top-6 w-full text-center z-10">
        <h1 className="text-3xl font-bold text-zinc-800 font-sans tracking-tight">my <span className="font-extrabold">favorite</span> albums</h1>
      </div>

      <div 
        className="grid grid-cols-6 grid-rows-6 gap-2 w-full h-full pt-16"
        style={{ maxHeight: '500px', maxWidth: '500px' }}
      >
        {GRID_LAYOUT.map((slot, i) => {
          const image = images[i];

          return (
            <div
              key={slot.id}
              className={`
                relative overflow-hidden rounded-sm bg-zinc-300 border border-zinc-400 group
                transition-transform hover:scale-[1.02] duration-200
              `}
              style={{
                gridColumnStart: slot.colStart,
                gridRowStart: slot.rowStart,
                gridColumnEnd: `span ${slot.colSpan}`,
                gridRowEnd: `span ${slot.rowSpan}`,
              }}
              draggable={!!image}
              onDragStart={(e) => handleDragStart(e, i)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, i)}
            >
              {image ? (
                <>
                  <img 
                    src={image.previewUrl} 
                    alt={`Album ${i}`}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <button 
                    onClick={() => onRemove(i)}
                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </>
              ) : (
                 <div className="w-full h-full flex items-center justify-center text-zinc-400">
                    <span className="text-xs opacity-50">{i + 1}</span>
                 </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Texture overlay for that paper feel */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
    </div>
  );
});

HeartGrid.displayName = "HeartGrid";

export default HeartGrid;