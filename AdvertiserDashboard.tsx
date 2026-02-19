import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, X, TrendingUp, MousePointer, Eye, DollarSign } from 'lucide-react';
import { supabase, Advertisement } from '../lib/supabase';

type FormData = {
  company_name: string;
  ad_title: string;
  ad_description: string;
  ad_url: string;
  keywords: string;
  budget: string;
  cost_per_click: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
};

const initialFormData: FormData = {
  company_name: '',
  ad_title: '',
  ad_description: '',
  ad_url: '',
  keywords: '',
  budget: '500',
  cost_per_click: '0.45',
  is_active: true,
  start_date: new Date().toISOString().split('T')[0],
  end_date: '',
};

export default function AdvertiserDashboard() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = async () => {
    const { data, error } = await supabase
      .from('advertisements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching ads:', error);
      return;
    }

    setAds(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const keywordsArray = formData.keywords
      .split(',')
      .map((keyword) => keyword.trim().toLowerCase())
      .filter((keyword) => keyword.length > 0);

    const adData = {
      company_name: formData.company_name,
      ad_title: formData.ad_title,
      ad_description: formData.ad_description,
      ad_url: formData.ad_url,
      keywords: keywordsArray,
      budget: parseFloat(formData.budget),
      cost_per_click: parseFloat(formData.cost_per_click),
      is_active: formData.is_active,
      start_date: formData.start_date,
      end_date: formData.end_date || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from('advertisements')
          .update(adData)
          .eq('id', editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('advertisements').insert([adData]);

        if (error) throw error;
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(initialFormData);
      fetchAds();
    } catch (error) {
      console.error('Error saving ad:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (ad: Advertisement) => {
    setFormData({
      company_name: ad.company_name,
      ad_title: ad.ad_title,
      ad_description: ad.ad_description,
      ad_url: ad.ad_url,
      keywords: ad.keywords.join(', '),
      budget: ad.budget.toString(),
      cost_per_click: ad.cost_per_click.toString(),
      is_active: ad.is_active,
      start_date: ad.start_date,
      end_date: ad.end_date || '',
    });
    setEditingId(ad.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this advertisement?')) return;

    const { error } = await supabase.from('advertisements').delete().eq('id', id);

    if (error) {
      console.error('Error deleting ad:', error);
      return;
    }

    fetchAds();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialFormData);
  };

  const totalImpressions = ads.reduce((sum, ad) => sum + ad.impressions, 0);
  const totalClicks = ads.reduce((sum, ad) => sum + ad.clicks, 0);
  const totalBudget = ads.reduce((sum, ad) => sum + ad.budget, 0);
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';

  return (
    <div>
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Impressions</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalImpressions.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <MousePointer className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Clicks</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalClicks.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">CTR</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{ctr}%</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Total Budget</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">${totalBudget.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-sky-50 border border-sky-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-900 mb-2">
          Why Advertise with KiwiSearch?
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span><strong>50% cheaper</strong> than Google Ads - reach NZ tourists at half the cost</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span><strong>Targeted audience</strong> - people actively searching for NZ tourism experiences</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span><strong>Simple pricing</strong> - pay only for clicks, not impressions</span>
          </li>
        </ul>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Advertisements ({ads.length})
        </h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200"
          >
            <Plus className="w-5 h-5" />
            Create Advertisement
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {editingId ? 'Edit Advertisement' : 'Create New Advertisement'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.company_name}
                  onChange={(e) =>
                    setFormData({ ...formData, company_name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ad Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.ad_title}
                  onChange={(e) =>
                    setFormData({ ...formData, ad_title: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ad Description *
              </label>
              <textarea
                required
                rows={3}
                value={formData.ad_description}
                onChange={(e) =>
                  setFormData({ ...formData, ad_description: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Landing Page URL *
              </label>
              <input
                type="url"
                required
                value={formData.ad_url}
                onChange={(e) =>
                  setFormData({ ...formData, ad_url: e.target.value })
                }
                placeholder="https://your-website.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Keywords (comma separated) *
              </label>
              <input
                type="text"
                required
                value={formData.keywords}
                onChange={(e) =>
                  setFormData({ ...formData, keywords: e.target.value })
                }
                placeholder="camping, tours, adventure, budget"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Your ad will appear when users search for these keywords
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Budget (NZD) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.budget}
                  onChange={(e) =>
                    setFormData({ ...formData, budget: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cost Per Click (NZD) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.cost_per_click}
                  onChange={(e) =>
                    setFormData({ ...formData, cost_per_click: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                />
                <p className="text-xs text-emerald-600 mt-1">
                  50% less than Google Ads average
                </p>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-emerald-600"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Active
                  </span>
                </label>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={(e) =>
                    setFormData({ ...formData, start_date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (optional)
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) =>
                    setFormData({ ...formData, end_date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200 disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {ads.map((ad) => (
          <div
            key={ad.id}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-bold text-gray-900">
                    {ad.ad_title}
                  </h3>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${
                      ad.is_active
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {ad.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm text-emerald-700 font-medium mb-2">
                  {ad.company_name}
                </p>
                <p className="text-gray-600 text-sm mb-3">{ad.ad_description}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {ad.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(ad)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDelete(ad.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <div>
                <p className="text-xs text-gray-500 mb-1">Impressions</p>
                <p className="text-lg font-bold text-gray-900">
                  {ad.impressions.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Clicks</p>
                <p className="text-lg font-bold text-gray-900">
                  {ad.clicks.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">CTR</p>
                <p className="text-lg font-bold text-gray-900">
                  {ad.impressions > 0
                    ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                    : '0.00'}
                  %
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Budget</p>
                <p className="text-lg font-bold text-gray-900">
                  ${ad.budget.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
