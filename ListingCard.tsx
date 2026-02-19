import { MapPin, DollarSign, ExternalLink, Tag } from 'lucide-react';
import { Listing } from '../lib/supabase';

type ListingCardProps = {
  listing: Listing;
};

const priceLabels: Record<string, string> = {
  free: 'FREE',
  budget: '$',
  moderate: '$$',
  premium: '$$$',
};

const categoryLabels: Record<string, string> = {
  camping: 'Camping',
  tourist_attraction: 'Tourist Attraction',
  cultural: 'Cultural Site',
  other: 'Other',
};

export default function ListingCard({ listing }: ListingCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-200 overflow-hidden border border-gray-100">
      {listing.image_url && (
        <div className="h-48 overflow-hidden">
          <img
            src={listing.image_url}
            alt={listing.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="p-6">
        {listing.featured && (
          <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full mb-3">
            Featured
          </span>
        )}
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          {listing.title}
        </h3>
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {listing.location}
          </span>
          <span className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" />
            {priceLabels[listing.price_range] || listing.price_range}
          </span>
          <span className="px-2 py-1 bg-sky-100 text-sky-700 rounded text-xs font-medium">
            {categoryLabels[listing.category] || listing.category}
          </span>
        </div>
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {listing.description}
        </p>
        {listing.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {listing.tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className="flex gap-3">
          {listing.website && (
            <a
              href={listing.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200 text-sm font-medium"
            >
              <ExternalLink className="w-4 h-4" />
              Visit Website
            </a>
          )}
          {listing.contact_info && (
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm font-medium">
              Contact
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
