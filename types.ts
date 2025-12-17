export type ArtStyle = 'ghibli' | 'disney' | 'comic' | 'kawaii' | 'pixel' | 'watercolor';

export interface BookSettings {
  childName: string;
  theme: string;
  style: ArtStyle;
  coverPhoto: string | null; // Base64 string of uploaded photo
  generatedCoverImage?: string | null; // Base64 string of AI generated cover
  paperSize: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
}

export type PageStatus = 'pending' | 'generating' | 'completed' | 'error' | 'regenerating';

export interface ColoringPage {
  id: string;
  imageUrl: string | null;
  prompt: string;
  status: PageStatus;
  error?: string;
}

export interface EditRequest {
  pageId: string;
  instruction: string;
}