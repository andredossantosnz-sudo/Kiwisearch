import { ExternalLink } from 'lucide-react';
import { Advertisement } from '../lib/supabase';
import { supabase } from '../lib/supabase';

type AdCardProps = {
  ad: Advertisement;
  searchQuery?: string;
};

export default function AdCard({ ad, searchQuery }: AdCardProps) {
  const handleAdClick = async () => {
    await supabase.from('advertisements').update({
      clicks: ad.clicks + 1,
    }).eq('id', ad.id);

    await supabase.from('ad_clicks').insert({
      ad_id: ad.id,
      search_query: searchQuery || '',
    });

    window.open(ad.ad_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl shadow-md border-2 border-amber-200 overflow-hidden">
      <div className="px-4 py-2 bg-amber-100 border-b border-amber-200">
        <span className="text-xs font-semibold text-amber-800">SPONSORED</span>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              {ad.ad_title}
            </h3>
            <p className="text-sm text-emerald-700 font-medium">
              {ad.company_name}
            </p>
          </div>
        </div>
        <p className="text-gray-700 text-sm mb-4 leading-relaxed">
          {ad.ad_description}
        </p>
        <button
          onClick={handleAdClick}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200 text-sm font-semibold shadow-md hover:shadow-lg w-full justify-center"
        >
          <ExternalLink className="w-4 h-4" />
          Learn More
        </button>
        <p className="text-xs text-gray-500 mt-3 text-center">
          Ad · 50% less than Google Ads
        </p>
      </div>
    </div>
  );
}
