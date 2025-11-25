
import React, { useState } from 'react';
import { Book } from '../types';
import { getBookCover, getBookDownloadLink } from '../services/bookService';
import { analyzeBook } from '../services/geminiService';
import { X, Heart, Share2, Sparkles, Download, Info, Loader2, BookOpenText } from './Icons';

interface BookDetailProps {
  book: Book;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (book: Book) => void;
  onRead: (book: Book) => void;
}

export const BookDetail: React.FC<BookDetailProps> = ({ book, onClose, isFavorite, onToggleFavorite, onRead }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const coverUrl = getBookCover(book);
  const authors = book.authors.map(a => a.name.split(',').reverse().join(' ').trim()).join(', ');
  const epubLink = getBookDownloadLink(book, 'epub');
  const htmlLink = getBookDownloadLink(book, 'html');
  const txtLink = getBookDownloadLink(book, 'txt');
  
  const canReadOnline = !!(htmlLink || txtLink);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    const result = await analyzeBook(book.title, authors);
    setAnalysis(result);
    setAnalyzing(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 rounded-full hover:bg-stone-100 text-stone-600 transition-colors shadow-sm"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Left Column: Image & Actions */}
        <div className="w-full md:w-1/3 bg-stone-100 p-8 flex flex-col items-center justify-start overflow-y-auto border-r border-stone-200">
          <div className="aspect-[2/3] w-48 md:w-full max-w-[280px] shadow-xl rounded-lg overflow-hidden mb-6 rotate-1 hover:rotate-0 transition-transform duration-500">
            <img src={coverUrl} alt={book.title} className="w-full h-full object-cover" />
          </div>
          
          <div className="flex gap-3 w-full max-w-[280px] mb-6">
             <button 
              onClick={() => onToggleFavorite(book)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border font-medium transition-all ${
                isFavorite 
                  ? 'bg-rose-50 border-rose-200 text-rose-600' 
                  : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              {isFavorite ? 'Saved' : 'Save'}
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-stone-200 bg-white text-stone-600 hover:border-stone-300 font-medium transition-all">
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>

          <div className="w-full max-w-[280px] space-y-3">
            <h3 className="font-semibold text-stone-900 mb-1">Actions</h3>
            {canReadOnline ? (
              <button 
                onClick={() => onRead(book)}
                className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-brand-600 text-white text-center rounded-lg hover:bg-brand-700 transition-colors font-medium shadow-sm hover:shadow-md"
              >
                <BookOpenText className="w-4 h-4" />
                {book.source === 'openlibrary' ? 'Read / Preview' : 'Read Online'}
              </button>
            ) : (
              <div className="w-full py-3 px-4 bg-stone-200 text-stone-500 text-center rounded-lg font-medium cursor-not-allowed">
                Read Online Unavailable
              </div>
            )}
            
            {epubLink && (
              <a href={epubLink} className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-white border border-stone-300 text-stone-700 rounded-lg hover:bg-stone-50 transition-colors text-sm">
                <Download className="w-4 h-4" />
                Download EPUB
              </a>
            )}
             {book.source === 'openlibrary' && !epubLink && (
               <p className="text-xs text-center text-stone-400 mt-2">
                 Source: Open Library / Internet Archive
               </p>
             )}
          </div>
        </div>

        {/* Right Column: Details & AI */}
        <div className="w-full md:w-2/3 p-8 md:p-12 overflow-y-auto bg-white">
          <div className="mb-8">
            <h1 className="font-serif font-bold text-3xl md:text-4xl text-stone-900 mb-2">{book.title}</h1>
            <p className="text-xl text-stone-600 font-medium">{authors}</p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {book.subjects.slice(0, 4).map(subject => (
              <span key={subject} className="px-3 py-1 bg-stone-100 text-stone-600 text-xs rounded-full border border-stone-200">
                {subject.split(' -- ')[0]}
              </span>
            ))}
            <span className="px-3 py-1 bg-brand-50 text-brand-700 text-xs rounded-full border border-brand-100 uppercase">
              {book.languages.join(', ')}
            </span>
             <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-100">
              {book.source === 'openlibrary' ? 'Open Library' : 'Project Gutenberg'}
            </span>
          </div>

          {/* AI Analysis Section */}
          <div className="bg-gradient-to-br from-stone-50 to-white border border-stone-200 rounded-2xl p-6 shadow-sm mb-8 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <Sparkles className="w-24 h-24 text-brand-500" />
             </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-brand-700">
                  <Sparkles className="w-5 h-5" />
                  <h3 className="font-semibold">AI Analysis</h3>
                </div>
                {!analysis && !analyzing && (
                  <button 
                    onClick={handleAnalyze}
                    className="text-sm px-4 py-2 bg-white border border-brand-200 text-brand-700 rounded-lg hover:bg-brand-50 transition-colors shadow-sm"
                  >
                    Generate Summary
                  </button>
                )}
              </div>
              
              <div className="text-stone-700 leading-relaxed text-sm md:text-base">
                {analyzing ? (
                  <div className="flex items-center gap-2 py-4 text-stone-500">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing text structure and themes...
                  </div>
                ) : analysis ? (
                  <div className="prose prose-stone prose-sm">
                     <div dangerouslySetInnerHTML={{ __html: analysis.replace(/\n/g, '<br/>') }} />
                  </div>
                ) : (
                  <p className="text-stone-500 italic">
                    Tap "Generate Summary" to get an AI-powered overview of this book's themes, significance, and content using Gemini.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-stone-50 p-5 rounded-xl">
              <h4 className="flex items-center gap-2 font-semibold text-stone-800 mb-3">
                <Info className="w-4 h-4" />
                Details
              </h4>
              <ul className="space-y-2 text-sm text-stone-600">
                <li className="flex justify-between">
                  <span>Reads/Downloads:</span>
                  <span className="font-medium">{book.download_count.toLocaleString()}</span>
                </li>
                <li className="flex justify-between">
                  <span>Language:</span>
                  <span className="font-medium">{book.languages.join(', ')}</span>
                </li>
                <li className="flex justify-between">
                  <span>Copyright:</span>
                  <span className="font-medium">{book.copyright ? 'Yes' : 'Public Domain'}</span>
                </li>
                <li className="flex justify-between">
                  <span>Media Type:</span>
                  <span className="font-medium">{book.media_type}</span>
                </li>
              </ul>
            </div>
             <div className="bg-stone-50 p-5 rounded-xl">
              <h4 className="flex items-center gap-2 font-semibold text-stone-800 mb-3">
                <Download className="w-4 h-4" />
                Available Formats
              </h4>
              <div className="flex flex-wrap gap-2">
                {Object.keys(book.formats).map(mime => (
                  <span key={mime} className="text-xs px-2 py-1 bg-white border border-stone-200 rounded text-stone-500">
                    {mime.split('/')[1]}
                  </span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
