import { useState } from 'react';
import HomePage from './components/HomePage';
import SearchResults from './components/SearchResults';
import AdminPanel from './components/AdminPanel';
import { Menu } from 'lucide-react';

type View = 'home' | 'search' | 'admin';

function App() {
  const [view, setView] = useState<View>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setView('search');
  };

  const handleBack = () => {
    setView('home');
    setSearchQuery('');
  };

  return (
    <>
      {view !== 'admin' && (
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="fixed top-4 right-4 z-50 p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-200"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
      )}

      {showMenu && view !== 'admin' && (
        <div className="fixed top-20 right-4 z-50 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
          <button
            onClick={() => {
              setView('admin');
              setShowMenu(false);
            }}
            className="w-full px-6 py-3 text-left hover:bg-emerald-50 transition-colors duration-200 font-medium text-gray-700"
          >
            Admin Panel
          </button>
          <button
            onClick={() => {
              setView('home');
              setShowMenu(false);
            }}
            className="w-full px-6 py-3 text-left hover:bg-emerald-50 transition-colors duration-200 font-medium text-gray-700"
          >
            Back to Home
          </button>
        </div>
      )}

      {view === 'home' && <HomePage onSearch={handleSearch} />}
      {view === 'search' && (
        <SearchResults
          query={searchQuery}
          onBack={handleBack}
          onNewSearch={handleSearch}
        />
      )}
      {view === 'admin' && <AdminPanel onBack={() => setView('home')} />}
    </>
  );
}

export default App;
