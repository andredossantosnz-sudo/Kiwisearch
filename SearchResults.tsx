import { Search, Mountain, ArrowLeft, Filter } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase, Listing, Advertisement } from '../lib/supabase';
import ListingCard from './ListingCard';
import AdCard from './AdCard';

type SearchResultsProps = {
  query: string;
  onBack: () => void;
  onNewSearch: (query: string) => void;
};

export default function SearchResults({ query, onBack, onNewSearch }: SearchResultsProps) {
  const [searchQuery, setSearchQuery] = useState(query);
  const [listings, setListings] = useState<Listing[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');

  useEffect(() => {
    fetchResults();
  }, [query]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      let listingsQuery = supabase.from('listings').select('*');

      if (query) {
        listingsQuery = listingsQuery.or(
          `title.ilike.%${query}%,description.ilike.%${query}%,tags.cs.{${query}},location.ilike.%${query}%`
        );
      }

      if (selectedCategory !== 'all') {
        listingsQuery = listingsQuery.eq('category', selectedCategory);
      }

      if (selectedPriceRange !== 'all') {
        listingsQuery = listingsQuery.eq('price_range', selectedPriceRange);
      }

      listingsQuery = listingsQuery.order('featured', { ascending: false }).order('created_at', { ascending: false });

      const { data: listingsData, error: listingsError } = await listingsQuery;

      if (listingsError) throw listingsError;

      let adsQuery = supabase
        .from('advertisements')
        .select('*')
        .eq('is_active', true);

      if (query) {
        adsQuery = adsQuery.contains('keywords', [query.toLowerCase()]);
      }

      const { data: adsData, error: adsError } = await adsQuery.limit(3);

      if (adsError) throw adsError;

      setListings(listingsData || []);
      setAds(adsData || []);

      if (adsData) {
        for (const ad of adsData) {
          await supabase
            .from('advertisements')
            .update({ impressions: ad.impressions + 1 })
            .eq('id', ad.id);
        }
      }

      await supabase.from('search_queries').insert({
        query: query || 'browse all',
        results_count: listingsData?.length || 0,
      });
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() !== query) {
      onNewSearch(searchQuery.trim());
    }
  };

  useEffect(() => {
    fetchResults();
  }, [selectedCategory, selectedPriceRange]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2">
              <Mountain className="w-8 h-8 text-emerald-600" />
              <h1 className="text-2xl font-bold text-gray-900">
                Kiwi<span className="text-emerald-600">Search</span>
              </h1>
            </div>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for camping grounds, tourist spots..."
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200 font-medium"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          <aside className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4">
                <Filter className="w-5 h-5" />
                Filters
              </h2>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                  Category
                </h3>
                <div className="space-y-2">
                  {[
                    { value: 'all', label: 'All Categories' },
                    { value: 'camping', label: 'Camping' },
                    { value: 'tourist_attraction', label: 'Tourist Attractions' },
                    { value: 'cultural', label: 'Cultural Sites' },
                  ].map((category) => (
                    <label
                      key={category.value}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="category"
                        value={category.value}
                        checked={selectedCategory === category.value}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-4 h-4 text-emerald-600"
                      />
                      <span className="text-sm text-gray-700">
                        {category.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                  Price Range
                </h3>
                <div className="space-y-2">
                  {[
                    { value: 'all', label: 'All Prices' },
                    { value: 'free', label: 'Free' },
                    { value: 'budget', label: 'Budget ($)' },
                    { value: 'moderate', label: 'Moderate ($$)' },
                    { value: 'premium', label: 'Premium ($$$)' },
                  ].map((price) => (
                    <label
                      key={price.value}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="price"
                        value={price.value}
                        checked={selectedPriceRange === price.value}
                        onChange={(e) => setSelectedPriceRange(e.target.value)}
                        className="w-4 h-4 text-emerald-600"
                      />
                      <span className="text-sm text-gray-700">
                        {price.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {query ? `Results for "${query}"` : 'Browse All Listings'}
              </h2>
              <p className="text-gray-600">
                {loading ? 'Searching...' : `${listings.length} results found`}
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
              </div>
            ) : (
              <div className="space-y-6">
                {ads.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wide">
                      Sponsored Results
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4 mb-8">
                      {ads.map((ad) => (
                        <AdCard key={ad.id} ad={ad} searchQuery={query} />
                      ))}
                    </div>
                  </div>
                )}

                {listings.length === 0 ? (
                  <div className="text-center py-20">
                    <Mountain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      No results found
                    </h3>
                    <p className="text-gray-600">
                      Try adjusting your search or filters
                    </p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    {listings.map((listing) => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
