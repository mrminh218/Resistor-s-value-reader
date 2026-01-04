export interface ResistorAnalysis {
  bands: string[];
  colors: string[];
  resistanceValue: string;
  tolerance: string;
  explanation: string;
  confidence: 'High' | 'Medium' | 'Low';
}

export interface SearchResult {
  text: string;
  sources: Array<{
    uri: string;
    title: string;
  }>;
}

export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  status: 'idle' | 'analyzing' | 'success' | 'error';
  analysis: ResistorAnalysis | null;
  searchStatus: 'idle' | 'searching' | 'success' | 'error';
  searchResult: SearchResult | null;
  error?: string;
}

export enum BandColor {
  Black = 'black',
  Brown = 'brown',
  Red = 'red',
  Orange = 'orange',
  Yellow = 'yellow',
  Green = 'green',
  Blue = 'blue',
  Violet = 'violet',
  Grey = 'grey',
  White = 'white',
  Gold = 'gold',
  Silver = 'silver',
}