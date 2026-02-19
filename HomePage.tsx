import { Search, MapPin, Tent, Mountain, Heart } from 'lucide-react';
import { useState } from 'react';

type HomePageProps = {
  onSearch: (query: string) => void;
};

export default function HomePage({ onSearch }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const quickSearches = [
    { label: 'Free Camping', icon: Tent, query: 'free camping' },
    { label: 'Tourist Attractions', icon: Mountain, query: 'tourist attractions' },
    { label: 'Māori Culture', icon: Heart, query: 'maori culture' },
    { label: 'Budget Travel', icon: MapPin, query: 'budget' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-sky-50">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Mountain className="w-12 h-12 text-emerald-600" />
            <h1 className="text-5xl font-bold text-gray-900">
              Kiwi<span className="text-emerald-600">Search</span>
            </h1>
          </div>
          <p className="text-xl text-gray-600 mb-2">
            Your Gateway to New Zealand Tourism
          </p>
          <p className="text-sm text-gray-500">
            Discover camping, attractions, and culture - Search made for Kiwis
          </p>
        </div>

        <div className="max-w-3xl mx-auto mb-8">
          <form onSubmit={handleSearch} className="relative">
            <div className="relative flex items-center">
              <Search className="absolute left-6 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for camping grounds, tourist spots, Māori culture..."
                className="w-full pl-14 pr-6 py-5 text-lg rounded-full border-2 border-gray-200 focus:border-emerald-500 focus:outline-none shadow-lg hover:shadow-xl transition-all duration-200"
              />
            </div>
            <div className="flex justify-center gap-4 mt-6">
              <button
                type="submit"
                className="px-8 py-3 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors duration-200 shadow-md hover:shadow-lg font-medium"
              >
                Search NZ
              </button>
              <button
                type="button"
                onClick={() => onSearch('')}
                className="px-8 py-3 bg-white text-gray-700 rounded-full hover:bg-gray-50 transition-colors duration-200 shadow-md hover:shadow-lg font-medium border border-gray-200"
              >
                Browse All
              </button>
            </div>
          </form>
        </div>

        <div className="max-w-3xl mx-auto">
          <p className="text-center text-sm text-gray-600 mb-4">Quick searches:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickSearches.map((item) => (
              <button
                key={item.label}
                onClick={() => onSearch(item.query)}
                className="flex flex-col items-center gap-2 p-6 bg-white rounded-xl hover:bg-emerald-50 transition-all duration-200 shadow-md hover:shadow-lg border border-gray-100 hover:border-emerald-200"
              >
                <item.icon className="w-8 h-8 text-emerald-600" />
                <span className="text-sm font-medium text-gray-700">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-4xl mx-auto mt-16 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
            Why Choose KiwiSearch?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Tent className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Find Cheap Camping
              </h3>
              <p className="text-sm text-gray-600">
                Discover budget-friendly and free camping spots across NZ
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mountain className="w-8 h-8 text-sky-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Explore Attractions
              </h3>
              <p className="text-sm text-gray-600">
                Find tourist hotspots and hidden gems throughout New Zealand
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Learn Culture
              </h3>
              <p className="text-sm text-gray-600">
                Discover Māori heritage and New Zealand's rich cultural history
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-12 text-sm text-gray-500">
          <p>For businesses: Advertise here for 50% less than Google Ads</p>
        </div>
      </div>
    </div>
  );
}
