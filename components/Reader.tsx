
import React, { useState, useEffect } from 'react';
import { Book } from '../types';
import { getBookDownloadLink } from '../services/bookService';
import { ArrowLeft, BookOpenText, ExternalLink, Loader2, AlertTriangle } from './Icons';

interface ReaderProps {
  book: Book;
  onClose: () => void;
}

export const Reader: React.FC<ReaderProps> = ({ book, onClose }) => {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const htmlLink = getBookDownloadLink(book, 'html');
  const txtLink = getBookDownloadLink(book, 'txt');
  
  // Decide which link to use.
  // For Open Library, htmlLink is an embeddable iframe URL.
  // For Gutenberg, htmlLink is often blocked by X-Frame-Options, so we prefer fetching txt content.
  const isGutenberg = book.source === 'gutenberg';
  const readLink = isGutenberg ? txtLink : htmlLink;

  useEffect(() => {
    // If it's a Gutenberg book, we try to fetch the text content to render it natively
    if (isGutenberg && txtLink) {
      setLoading(true);
      setError(false);
      
      // Use AllOrigins as a CORS proxy to fetch the raw text file from Gutenberg
      fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(txtLink)}`)
        .then(async (res) => {
          if (!res.ok) throw new Error('Failed to load book content');
          return res.text();
        })
        .then((text) => {
          setContent(text);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch book text:", err);
          setError(true);
          setLoading(false);
        });
    }
  }, [book, isGutenberg, txtLink]);

  // Fallback UI if we can't display the book natively
  const renderFallback = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-stone-100 animate-in fade-in">
       <div className="max-w-md bg-white p-8 rounded-2xl shadow-lg border border-stone-200">
         {error ? (
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
         ) : (
            <BookOpenText className="w-16 h-16 text-brand-600 mx-auto mb-4" />
         )}
         <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
           {error ? "Couldn't load text" : "Read on Source Website"}
         </h2>
         <p className="text-stone-600 mb-6">
           {error 
             ? "We couldn't extract the text for this book. You can still read it on the original website."
             : "This book requires a specific viewer that works best in a separate window."
           }
         </p>
         <a 
           href={htmlLink || txtLink || '#'} 
           target="_blank" 
           rel="noopener noreferrer" 
           className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 text-white font-medium rounded-xl hover:bg-brand-700 transition-colors w-full"
         >
           Open Book <ExternalLink className="w-4 h-4" />
         </a>
       </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col h-screen w-screen">
      <div className="h-14 bg-stone-900 text-white flex items-center justify-between px-4 shadow-md flex-shrink-0 z-10">
        <button 
          onClick={onClose}
          className="flex items-center gap-2 hover:bg-stone-700 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Exit Reader</span>
        </button>
        <div className="flex items-center gap-2">
           <BookOpenText className="w-4 h-4 text-stone-400" />
           <h1 className="text-sm font-medium max-w-[200px] md:max-w-md truncate">{book.title}</h1>
        </div>
        <div className="w-20"></div> {/* Spacer */}
      </div>
      
      <div className="flex-1 w-full bg-stone-50 overflow-hidden relative">
        {isGutenberg ? (
          <>
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50 z-20">
                <Loader2 className="w-10 h-10 text-brand-600 animate-spin mb-4" />
                <p className="text-stone-500 font-medium">Fetching book content...</p>
              </div>
            )}
            
            {!loading && content ? (
              <div className="h-full overflow-y-auto p-4 md:p-0 scroll-smooth">
                <div className="max-w-3xl mx-auto bg-white shadow-sm min-h-full py-12 px-8 md:px-16 my-4 md:my-8 rounded-sm">
                   {/* Simple simulation of a book page */}
                   <div className="prose prose-stone prose-lg max-w-none font-serif whitespace-pre-wrap leading-relaxed">
                     {content}
                   </div>
                </div>
              </div>
            ) : (
              !loading && renderFallback()
            )}
          </>
        ) : (
          // Logic for Open Library / Internet Archive
          readLink ? (
            <iframe 
              src={readLink} 
              className="w-full h-full border-none"
              title={`Reading ${book.title}`}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              allowFullScreen
            />
          ) : renderFallback()
        )}
      </div>
    </div>
  );
};
