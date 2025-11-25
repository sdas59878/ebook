
import React from 'react';
import { Library, Search, Heart, Sparkles, Menu, X, BookOpen, User, LogOut, LayoutDashboard } from './Icons';
import { ViewState, LanguageCode, UserProfile } from '../types';

interface HeaderProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onSearch: (query: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedLang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  selectedGenre: string;
  onGenreChange: (genre: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  currentView, 
  onNavigate, 
  onSearch, 
  searchQuery, 
  setSearchQuery,
  selectedLang,
  onLanguageChange,
  selectedGenre,
  onGenreChange,
  user,
  onLogout
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery);
      setIsMobileMenuOpen(false);
    }
  };

  const navItems = [
    { label: 'Browse', value: 'HOME' as ViewState, icon: <Library className="w-4 h-4" /> },
    { label: 'Favorites', value: 'FAVORITES' as ViewState, icon: <Heart className="w-4 h-4" /> },
    { label: 'AI Librarian', value: 'AI_CHAT' as ViewState, icon: <Sparkles className="w-4 h-4" /> },
  ];

  if (user?.role === 'admin') {
    navItems.push({ label: 'Admin', value: 'ADMIN' as ViewState, icon: <LayoutDashboard className="w-4 h-4" /> });
  }

  const languages: { code: LanguageCode; label: string }[] = [
    { code: 'all', label: 'All Languages' },
    { code: 'en', label: 'English' },
  ];

  const genres = [
    'All Genres',
    'Fiction',
    'Mystery',
    'Science Fiction',
    'Romance',
    'History',
    'Philosophy',
    'Poetry',
    'Drama',
    'Literature'
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-stone-200 shadow-sm transition-all">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer flex-shrink-0"
          onClick={() => onNavigate('HOME')}
        >
          <div className="bg-brand-600 text-white p-1.5 rounded-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="hidden md:block text-xl font-serif font-bold text-stone-800 tracking-tight">Lumina</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.value}
              onClick={() => onNavigate(item.value)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all ${
                currentView === item.value 
                  ? 'bg-brand-100 text-brand-900' 
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Search Bar (Desktop) */}
        <div className="hidden lg:flex items-center flex-1 max-w-md gap-2">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-9 pr-4 py-2 bg-stone-100 border-none rounded-full text-sm focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
          </form>
          
          <select 
            value={selectedLang} 
            onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
            className="bg-stone-100 border-none rounded-full py-2 px-3 text-sm text-stone-700 focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
          >
            {languages.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
           <select 
            value={selectedGenre} 
            onChange={(e) => onGenreChange(e.target.value)}
            className="bg-stone-100 border-none rounded-full py-2 px-3 text-sm text-stone-700 focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer w-24"
          >
            {genres.map(g => <option key={g} value={g === 'All Genres' ? 'all' : g.toLowerCase()}>{g}</option>)}
          </select>
        </div>

        {/* User Auth */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs font-semibold text-stone-700">{user.email.split('@')[0]}</span>
                <span className="text-[10px] text-stone-500 uppercase">{user.role}</span>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-stone-500 hover:bg-stone-100 rounded-full"
                title="Log Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => onNavigate('AUTH')}
              className="flex items-center gap-2 px-4 py-2 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-stone-800 transition-colors"
            >
              <User className="w-4 h-4" />
              <span className="hidden md:inline">Sign In</span>
            </button>
          )}
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-stone-600"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-white border-b border-stone-200 p-4 flex flex-col gap-4 animate-in slide-in-from-top-2 shadow-lg">
           <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-10 pr-4 py-3 bg-stone-100 rounded-lg text-sm outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400" />
          </form>
          
          <div className="grid grid-cols-2 gap-2">
            <select 
              value={selectedLang} 
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="bg-stone-100 rounded-lg py-3 px-3 text-sm"
            >
              {languages.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
            <select 
              value={selectedGenre} 
              onChange={(e) => onGenreChange(e.target.value)}
              className="bg-stone-100 rounded-lg py-3 px-3 text-sm"
            >
              {genres.map(g => <option key={g} value={g === 'All Genres' ? 'all' : g.toLowerCase()}>{g}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-2 border-t border-stone-100 pt-2">
            {navItems.map((item) => (
              <button
                key={item.value}
                onClick={() => {
                  onNavigate(item.value);
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                  currentView === item.value 
                    ? 'bg-brand-50 text-brand-900' 
                    : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
