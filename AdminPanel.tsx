import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import ListingsManager from './ListingsManager';
import AdvertiserDashboard from './AdvertiserDashboard';

type AdminPanelProps = {
  onBack: () => void;
};

type Tab = 'listings' | 'ads';

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('listings');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('listings')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
                activeTab === 'listings'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Manage Listings
            </button>
            <button
              onClick={() => setActiveTab('ads')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
                activeTab === 'ads'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Manage Advertisements
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {activeTab === 'listings' && <ListingsManager />}
        {activeTab === 'ads' && <AdvertiserDashboard />}
      </div>
    </div>
  );
}
