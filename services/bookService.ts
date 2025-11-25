
import { GutendexResponse, Book, LanguageCode, Author } from '../types';

const GUTENDEX_BASE_URL = 'https://gutendex.com/books';
const OPENLIB_BASE_URL = 'https://openlibrary.org/search.json';

interface FetchOptions {
  sort?: string;
  search?: string;
  topic?: string;
  languages?: LanguageCode;
}

const fetchGutendexBooks = async (options: FetchOptions): Promise<Book[]> => {
  const params = new URLSearchParams();
  if (options.sort) params.append('sort', options.sort);
  if (options.search) params.append('search', options.search);
  if (options.topic && options.topic !== 'all') params.append('topic', options.topic);
  if (options.languages && options.languages !== 'all') {
    params.append('languages', options.languages);
  }

  try {
    const url = `${GUTENDEX_BASE_URL}?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch from Gutendex');
    const data = await response.json();
    
    return data.results.map((b: any) => ({
      ...b,
      source: 'gutenberg'
    }));
  } catch (e) {
    console.warn("Gutendex fetch failed", e);
    return [];
  }
};

const fetchOpenLibraryBooks = async (options: FetchOptions): Promise<Book[]> => {
  const params = new URLSearchParams();
  const langMap: Record<string, string> = { 'en': 'eng' };
  const olLang = options.languages ? langMap[options.languages] : null;
  
  // Construct Query
  let queryParts = [];

  if (options.search) {
    queryParts.push(options.search);
  } else if (options.topic && options.topic !== 'all') {
    queryParts.push(`subject:${options.topic}`);
  } else {
    // Default browse logic
    queryParts.push('language:eng'); // Default to english context if browsing
  }

  if (olLang) {
    params.append('language', olLang);
  }

  // If no specific query, ensure we don't fetch everything in existence
  if (queryParts.length === 0) {
     queryParts.push('classic');
  }

  params.append('q', queryParts.join(' '));
  params.append('sort', 'editions'); // Sort by popularity
  
  // Request fields
  params.append('fields', 'key,title,author_name,cover_i,ia,subject,first_publish_year,language,editions_count');
  params.append('limit', '20'); // Limit to mix well with Gutendex

  try {
    const url = `${OPENLIB_BASE_URL}?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch from Open Library');
    const data = await response.json();

    return data.docs
      // Filter for books that have covers AND are available on Internet Archive (ia) for embedding
      .filter((doc: any) => doc.cover_i && doc.ia && doc.ia.length > 0) 
      .map((doc: any) => {
        const authors: Author[] = (doc.author_name || []).slice(0, 3).map((name: string) => ({ name, birth_year: null, death_year: null }));
        
        const formats: any = {};
        let media_type = 'Text';
        
        // Cover image
        if (doc.cover_i) {
          formats['image/jpeg'] = `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
        }

        // Reader links - Prioritize Internet Archive Embed
        const iaId = doc.ia[0];
        formats['text/html'] = `https://archive.org/embed/${iaId}`;
        formats['application/epub+zip'] = `https://archive.org/download/${iaId}/${iaId}.epub`;

        return {
          id: doc.key, 
          title: doc.title,
          authors: authors.length ? authors : [{ name: 'Unknown', birth_year: null, death_year: null }],
          translators: [],
          subjects: (doc.subject || []).slice(0, 5),
          bookshelves: [],
          languages: doc.language || [],
          copyright: false, 
          media_type,
          formats,
          download_count: doc.editions_count || 0,
          source: 'openlibrary'
        };
      });
  } catch (e) {
    console.warn("OpenLibrary fetch failed", e);
    return [];
  }
};

export const fetchBooks = async (options: FetchOptions = {}): Promise<GutendexResponse> => {
  try {
    // Fetch from both sources in parallel for maximum content
    const [gutendexBooks, olBooks] = await Promise.all([
      fetchGutendexBooks(options),
      fetchOpenLibraryBooks(options)
    ]);

    // Interleave results to show variety
    const combinedResults: Book[] = [];
    const maxLength = Math.max(gutendexBooks.length, olBooks.length);
    
    for (let i = 0; i < maxLength; i++) {
      if (i < gutendexBooks.length) combinedResults.push(gutendexBooks[i]);
      if (i < olBooks.length) combinedResults.push(olBooks[i]);
    }

    return {
      count: combinedResults.length,
      next: null,
      previous: null,
      results: combinedResults
    };
  } catch (error) {
    console.error("Error fetching books:", error);
    return { count: 0, next: null, previous: null, results: [] };
  }
};

export const getBookCover = (book: Book): string => {
  return book.formats['image/jpeg'] || 'https://picsum.photos/200/300';
};

export const getBookDownloadLink = (book: Book, format: 'epub' | 'html' | 'txt'): string | null => {
  const formats = book.formats;
  if (format === 'epub') return formats['application/epub+zip'] || null;
  if (format === 'html') return formats['text/html'] || null;
  if (format === 'txt') return formats['text/plain'] || formats['text/plain; charset=utf-8'] || null;
  return null;
};
