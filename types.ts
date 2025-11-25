
export interface Author {
  name: string;
  birth_year?: number | null;
  death_year?: number | null;
}

export interface BookFormat {
  [mimeType: string]: string;
}

export interface Book {
  id: string | number;
  title: string;
  authors: Author[];
  translators: Author[];
  subjects: string[];
  bookshelves: string[];
  languages: string[];
  copyright: boolean | null;
  media_type: string;
  formats: BookFormat;
  download_count: number;
  // New fields for Open Library compatibility
  source?: 'gutenberg' | 'openlibrary';
  description?: string;
}

export interface GutendexResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Book[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'HOME' | 'SEARCH' | 'BOOK_DETAIL' | 'FAVORITES' | 'AI_CHAT' | 'READ' | 'AUTH' | 'ADMIN';

export type LanguageCode = 'en' | 'all';

export interface UserProfile {
  id: string;
  email: string;
  role: 'user' | 'admin';
  created_at: string;
}

export type AuthMode = 'SIGN_IN' | 'SIGN_UP';
