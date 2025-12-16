export interface GridSlot {
  id: number;
  colStart: number;
  rowStart: number;
  colSpan: number;
  rowSpan: number;
  type: 'small' | 'large';
}

export interface AlbumImage {
  id: string;
  file: File;
  previewUrl: string;
}

// Maps the 15 slots exactly to a 6-column grid structure
export const GRID_LAYOUT: GridSlot[] = [
  // Top Row (Lobes)
  { id: 0, colStart: 2, rowStart: 1, colSpan: 1, rowSpan: 1, type: 'small' }, // Left Lobe Inner
  { id: 1, colStart: 3, rowStart: 1, colSpan: 1, rowSpan: 1, type: 'small' }, // Left Lobe Outer
  { id: 2, colStart: 4, rowStart: 1, colSpan: 2, rowSpan: 2, type: 'large' }, // Right Lobe Big

  // Second Row
  { id: 3, colStart: 1, rowStart: 2, colSpan: 1, rowSpan: 1, type: 'small' }, // Far Left Top
  { id: 4, colStart: 2, rowStart: 2, colSpan: 2, rowSpan: 2, type: 'large' }, // Left Big
  { id: 5, colStart: 6, rowStart: 2, colSpan: 1, rowSpan: 1, type: 'small' }, // Far Right Top

  // Third Row
  { id: 6, colStart: 1, rowStart: 3, colSpan: 1, rowSpan: 1, type: 'small' }, // Far Left Bottom
  { id: 7, colStart: 4, rowStart: 3, colSpan: 1, rowSpan: 1, type: 'small' }, // Center Mid
  { id: 8, colStart: 5, rowStart: 3, colSpan: 2, rowSpan: 2, type: 'large' }, // Right Mid Big
  
  // Fourth Row
  { id: 9, colStart: 2, rowStart: 4, colSpan: 1, rowSpan: 1, type: 'small' }, // Left Bot
  { id: 10, colStart: 3, rowStart: 4, colSpan: 2, rowSpan: 2, type: 'large' }, // Center Bot Big
  
  // Fifth Row (Tapering)
  { id: 11, colStart: 5, rowStart: 5, colSpan: 1, rowSpan: 1, type: 'small' }, // Right Bot
  
  // Extra fillers to match 15 count and shape density
  { id: 12, colStart: 1, rowStart: 4, colSpan: 1, rowSpan: 1, type: 'small' }, // Far Left Bot 2
  { id: 13, colStart: 6, rowStart: 4, colSpan: 1, rowSpan: 1, type: 'small' }, // Far Right Bot 2
  
  // Tip
  { id: 14, colStart: 4, rowStart: 6, colSpan: 1, rowSpan: 1, type: 'small' }, // Tip
];
