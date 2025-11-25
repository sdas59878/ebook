
import React from 'react';
import { Book } from '../types';
import { getBookCover } from '../services/bookService';
import { Heart } from './Icons';

interface BookCardProps {
  book: Book;
  onClick: (book: Book) => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent, book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onClick, isFavorite, onToggleFavorite }) => {
  const coverUrl = getBookCover(book);
  const authors = book.authors.map(a => a.name.split(',').reverse().join(' ').trim()).join(', ') || 'Unknown Author';

  return (
    <div 
      className="group relative flex flex-col bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-100 overflow-hidden cursor-pointer"
      onClick={() => onClick(book)}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-stone-200">
        <img 
          src={coverUrl} 
          alt={book.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
          <span className="text-white text-xs font-medium bg-black/30 backdrop-blur-sm px-2 py-1 rounded-full">
            {book.download_count.toLocaleString()} reads
          </span>
        </div>
        <button 
          onClick={(e) => onToggleFavorite(e, book)}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${
            isFavorite ? 'bg-rose-500 text-white' : 'bg-white/80 text-stone-500 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-serif font-bold text-lg text-stone-900 leading-tight mb-1 line-clamp-2 group-hover:text-brand-700 transition-colors">
          {book.title}
        </h3>
        <p className="text-stone-500 text-sm mb-3 line-clamp-1">{authors}</p>
        
        <div className="mt-auto flex gap-2">
           {book.subjects.slice(0, 1).map(subject => (
             <span key={subject} className="text-xs px-2 py-1 bg-stone-100 text-stone-600 rounded-md truncate max-w-full">
               {subject.split(' -- ')[0]}
             </span>
           ))}
        </div>
      </div>
    </div>
  );
};
