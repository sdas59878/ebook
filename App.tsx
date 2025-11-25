
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { BookCard } from './components/BookCard';
import { BookDetail } from './components/BookDetail';
import { AILibrarian } from './components/AILibrarian';
import { AuthForm } from './components/AuthForm';
import { Reader } from './components/Reader';
import { Loader2, Library, LayoutDashboard, BookOpen, Globe, Sparkles, BookOpenText } from './components/Icons';
import { fetchBooks } from './services/bookService';
import { supabase } from './lib/supabaseClient';
import { Book, ViewState, LanguageCode, UserProfile } from './types';

function App() {
  const [view, setView] = useState<ViewState>('HOME');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [language, setLanguage] = useState<LanguageCode>('all');
  const [genre, setGenre] = useState<string>('all');

  // Auth & User Data
  const [user, setUser] = useState<UserProfile | null>(null);
  const [favorites, setFavorites] = useState<(string | number)[]>([]); // Updated type
  const [favoriteBooks, setFavoriteBooks] = useState<Book[]>([]);
  
  // Mock Admin Stats
  const [adminStats] = useState({ users: 12, totalReads: 450 });

  // Initialize
  useEffect(() => {
    checkUser();
    loadBooks();
    
    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const u = session.user;
        const profile: UserProfile = {
          id: u.id,
          email: u.email || '',
          role: 'user', // In a real app, you'd fetch this from a profiles table
          created_at: u.created_at || new Date().toISOString()
        };
        setUser(profile);
        loadFavorites(u.id);
        setView('HOME');
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setFavorites([]);
        setFavoriteBooks([]);
        setView('HOME');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Reload books when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 500);
    return () => clearTimeout(timer);
  }, [language, genre, searchQuery]);

  const checkUser = async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      const u = data.session.user;
      setUser({
        id: u.id,
        email: u.email || '',
        role: 'user', // Default to user, in real app fetch from DB
        created_at: u.created_at || new Date().toISOString()
      });
      loadFavorites(u.id);
    }
  };

  const loadFavorites = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('book_data')
        .eq('user_id', userId);

      if (error) {
        console.error('Error loading favorites:', error);
        return;
      }

      if (data) {
        const books = data.map((item: any) => item.book_data);
        setFavoriteBooks(books);
        setFavorites(books.map((b: Book) => b.id));
      }
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  };

  const loadBooks = async () => {
    setLoading(true);
    try {
      const response = await fetchBooks({
        search: searchQuery,
        sort: 'popular',
        topic: genre,
        languages: language
      });
      setBooks(response.results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (e: React.MouseEvent | null, book: Book) => {
    e?.stopPropagation();
    if (!user) {
      setView('AUTH');
      return;
    }

    const isFav = favorites.includes(book.id);
    
    // Optimistic Update
    let newFavBooks: Book[];
    if (isFav) {
      newFavBooks = favoriteBooks.filter(b => b.id !== book.id);
    } else {
      newFavBooks = [...favoriteBooks, book];
    }
    setFavoriteBooks(newFavBooks);
    setFavorites(newFavBooks.map(b => b.id));

    try {
      if (isFav) {
        // Remove from DB
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('book_id', book.id.toString());
        
        if (error) throw error;
      } else {
        // Add to DB
        const { error } = await supabase
          .from('favorites')
          .insert({
            user_id: user.id,
            book_id: book.id.toString(),
            book_data: book
          });
          
        if (error) throw error;
      }
    } catch (error) {
      console.error("Error updating favorites:", error);
      // Revert optimistic update on error
      if (isFav) {
        setFavoriteBooks([...favoriteBooks]);
        setFavorites(favoriteBooks.map(b => b.id));
      } else {
        const reverted = favoriteBooks.filter(b => b.id !== book.id);
        setFavoriteBooks(reverted);
        setFavorites(reverted.map(b => b.id));
      }
      alert("Failed to save favorite. Please try again.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    // State clearing handled by auth listener
  };

  const handleReadBook = (book: Book) => {
    setReadingBook(book);
    setSelectedBook(null);
    setView('READ');
  };

  const renderContent = () => {
    if (view === 'READ' && readingBook) {
      return <Reader book={readingBook} onClose={() => setView('HOME')} />;
    }

    if (view === 'AUTH') {
      // AuthForm now relies on the auth listener in App to handle success
      return <AuthForm onSuccess={() => {}} />; 
    }

    if (view === 'ADMIN') {
       if (user?.role !== 'admin') return (
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-stone-800">Access Restricted</h2>
          <p className="text-stone-500 mt-2">You need administrator privileges to view this page.</p>
          <button 
            onClick={() => setView('HOME')}
            className="mt-6 px-6 py-2 bg-brand-600 text-white rounded-lg"
          >
            Go Home
          </button>
        </div>
       );

       return (
         <div className="container mx-auto px-4 py-8">
            <h2 className="font-serif font-bold text-3xl text-stone-900 mb-6 flex items-center gap-2">
              <LayoutDashboard className="w-8 h-8" /> Admin Dashboard
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">
                <p className="text-stone-500 text-sm">Registered Users</p>
                <p className="text-3xl font-bold text-brand-600">{adminStats.users}</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">
                <p className="text-stone-500 text-sm">Total Book Reads</p>
                <p className="text-3xl font-bold text-brand-600">{adminStats.totalReads}</p>
              </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">
                <p className="text-stone-500 text-sm">System Status</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  <span className="font-medium text-stone-700">Operational</span>
                </div>
              </div>
            </div>
         </div>
       );
    }

    if (view === 'AI_CHAT') {
      return (
        <div className="container mx-auto px-4 py-8 animate-in fade-in">
           <div className="text-center mb-8">
            <h2 className="font-serif font-bold text-3xl text-stone-900 mb-2">Ask the Librarian</h2>
            <p className="text-stone-600">Get personalized reading recommendations and literary insights powered by Gemini.</p>
          </div>
          <AILibrarian />
        </div>
      );
    }

    if (view === 'FAVORITES') {
       if (favoriteBooks.length === 0) {
        return (
          <div className="container mx-auto px-4 py-20 text-center animate-in fade-in">
            <div className="bg-stone-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Library className="w-10 h-10 text-stone-400" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-stone-800 mb-2">Your library is empty</h2>
            <p className="text-stone-500 mb-8">Save books you love to build your personal collection.</p>
            <button 
              onClick={() => { setView('HOME'); }}
              className="px-6 py-3 bg-brand-600 text-white rounded-full font-medium hover:bg-brand-700 transition-colors"
            >
              Browse Books
            </button>
          </div>
        );
      }
      return (
        <div className="container mx-auto px-4 py-8 animate-in fade-in">
          <h2 className="font-serif font-bold text-2xl text-stone-900 mb-6 flex items-center gap-2">
            Your Favorites <span className="text-sm font-sans font-normal text-stone-500 bg-stone-100 px-2 py-1 rounded-full">{favoriteBooks.length}</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {favoriteBooks.map(book => (
              <BookCard 
                key={book.id} 
                book={book} 
                onClick={setSelectedBook} 
                isFavorite={true}
                onToggleFavorite={(e) => toggleFavorite(e, book)}
              />
            ))}
          </div>
        </div>
      );
    }

    // HOME & SEARCH views
    return (
      <div className="container mx-auto px-4 py-8">
        {view === 'HOME' && !searchQuery && language === 'all' && genre === 'all' && (
          <>
            <div className="mb-12 text-center md:text-left bg-stone-900 text-stone-100 rounded-3xl p-8 md:p-16 relative overflow-hidden shadow-2xl">
              <div className="relative z-10 max-w-2xl">
                <h1 className="font-serif font-bold text-3xl md:text-5xl mb-6 leading-tight">
                  A World of Stories, <br/> Open to Everyone.
                </h1>
                <p className="text-stone-300 text-lg mb-8 max-w-lg">
                  Access thousands of free eBooks. Discover English classics and explore our vast collection of literature from open sources.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setView('AI_CHAT')}
                    className="px-6 py-3 bg-brand-500 text-white font-medium rounded-full hover:bg-brand-400 transition-colors inline-flex items-center gap-2"
                  >
                    Ask AI Librarian <span aria-hidden="true">&rarr;</span>
                  </button>
                  {!user && (
                      <button 
                      onClick={() => setView('AUTH')}
                      className="px-6 py-3 bg-white/10 backdrop-blur-md text-white border border-white/20 font-medium rounded-full hover:bg-white/20 transition-colors"
                    >
                      Join Now
                    </button>
                  )}
                </div>
              </div>
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-900/50 rounded-full blur-3xl pointer-events-none translate-x-1/3 -translate-y-1/4"></div>
              <div className="absolute bottom-0 right-10 opacity-20 transform rotate-12 pointer-events-none">
                  <BookOpen className="w-64 h-64 text-brand-200" />
              </div>
            </div>
          </>
        )}

        <div className="flex items-center justify-between mb-6">
           <h2 className="font-serif font-bold text-2xl text-stone-900 flex items-center gap-2">
             {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <BookOpenText className="w-6 h-6" />}
             
             {loading ? 'Updating Library...' : 
              searchQuery ? `Search: "${searchQuery}"` : 
              genre !== 'all' ? `${genre.charAt(0).toUpperCase() + genre.slice(1)}` :
              'Trending Books'}
          </h2>
          {!loading && (
            <span className="text-sm text-stone-500 bg-stone-100 px-3 py-1 rounded-full">{books.length} titles</span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] bg-stone-200 rounded-xl mb-4"></div>
                <div className="h-4 bg-stone-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-stone-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : books.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in slide-in-from-bottom-4 duration-500">
            {books.map(book => (
              <BookCard 
                key={book.id} 
                book={book} 
                onClick={setSelectedBook} 
                isFavorite={favorites.includes(book.id)}
                onToggleFavorite={(e) => toggleFavorite(e, book)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-stone-50 rounded-xl border border-dashed border-stone-200">
            <Library className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-700">No books found</h3>
            <p className="text-stone-500">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {view !== 'READ' && (
        <Header 
          currentView={view}
          onNavigate={setView}
          onSearch={(q) => { setSearchQuery(q); setView('HOME'); }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedLang={language}
          onLanguageChange={setLanguage}
          selectedGenre={genre}
          onGenreChange={setGenre}
          user={user}
          onLogout={handleLogout}
        />
      )}
      
      <main>
        {renderContent()}
      </main>

      {selectedBook && (
        <BookDetail 
          book={selectedBook} 
          onClose={() => setSelectedBook(null)} 
          isFavorite={favorites.includes(selectedBook.id)}
          onToggleFavorite={(book) => toggleFavorite(null, book)}
          onRead={handleReadBook}
        />
      )}
    </div>
  );
}

export default App;
