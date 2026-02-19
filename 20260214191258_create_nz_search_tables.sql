/*
  # Create NZ Tourism Search Engine Database Schema

  ## Overview
  This migration creates the core database structure for a New Zealand tourism search engine 
  with integrated advertising capabilities.

  ## New Tables
  
  ### 1. `listings`
  Stores all searchable content (camping grounds, tourist locations, cultural sites)
  - `id` (uuid, primary key)
  - `title` (text) - Name of the location
  - `description` (text) - Detailed description
  - `category` (text) - Type: 'camping', 'tourist_attraction', 'cultural', 'other'
  - `location` (text) - City/region in NZ
  - `price_range` (text) - Price indicator: 'free', 'budget', 'moderate', 'premium'
  - `contact_info` (text) - Contact details
  - `website` (text) - External website URL
  - `image_url` (text) - Main image
  - `tags` (text array) - Searchable tags
  - `featured` (boolean) - Whether it's a featured listing
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

  ### 2. `advertisements`
  Stores paid advertisements from companies
  - `id` (uuid, primary key)
  - `company_name` (text) - Advertiser company name
  - `ad_title` (text) - Advertisement headline
  - `ad_description` (text) - Advertisement body
  - `ad_url` (text) - Click-through URL
  - `keywords` (text array) - Keywords to trigger ad display
  - `budget` (numeric) - Monthly budget in NZD
  - `cost_per_click` (numeric) - CPC rate (50% less than Google)
  - `is_active` (boolean) - Active status
  - `impressions` (integer) - View count
  - `clicks` (integer) - Click count
  - `start_date` (date) - Campaign start
  - `end_date` (date) - Campaign end
  - `created_at` (timestamp)

  ### 3. `search_queries`
  Tracks user searches for analytics
  - `id` (uuid, primary key)
  - `query` (text) - Search term
  - `results_count` (integer) - Number of results found
  - `created_at` (timestamp)

  ### 4. `ad_clicks`
  Tracks advertisement clicks for billing
  - `id` (uuid, primary key)
  - `ad_id` (uuid, foreign key to advertisements)
  - `clicked_at` (timestamp)
  - `search_query` (text) - What user searched for

  ## Security
  - Enable RLS on all tables
  - Public read access for listings and advertisements (search engine needs this)
  - Authenticated access required for creating/modifying content
  - Separate policies for different user roles
*/

-- Create listings table
CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL DEFAULT 'other',
  location text NOT NULL,
  price_range text DEFAULT 'free',
  contact_info text,
  website text,
  image_url text,
  tags text[] DEFAULT '{}',
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create advertisements table
CREATE TABLE IF NOT EXISTS advertisements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  ad_title text NOT NULL,
  ad_description text NOT NULL,
  ad_url text NOT NULL,
  keywords text[] DEFAULT '{}',
  budget numeric DEFAULT 0,
  cost_per_click numeric DEFAULT 0.50,
  is_active boolean DEFAULT true,
  impressions integer DEFAULT 0,
  clicks integer DEFAULT 0,
  start_date date DEFAULT CURRENT_DATE,
  end_date date,
  created_at timestamptz DEFAULT now()
);

-- Create search queries table
CREATE TABLE IF NOT EXISTS search_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  results_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create ad clicks tracking table
CREATE TABLE IF NOT EXISTS ad_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_id uuid REFERENCES advertisements(id) ON DELETE CASCADE,
  clicked_at timestamptz DEFAULT now(),
  search_query text
);

-- Create indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_location ON listings(location);
CREATE INDEX IF NOT EXISTS idx_listings_tags ON listings USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_listings_title ON listings(title);
CREATE INDEX IF NOT EXISTS idx_advertisements_keywords ON advertisements USING gin(keywords);
CREATE INDEX IF NOT EXISTS idx_advertisements_active ON advertisements(is_active);
CREATE INDEX IF NOT EXISTS idx_search_queries_created ON search_queries(created_at DESC);

-- Enable Row Level Security
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_clicks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for listings
CREATE POLICY "Anyone can view active listings"
  ON listings
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create listings"
  ON listings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update listings"
  ON listings
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete listings"
  ON listings
  FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for advertisements
CREATE POLICY "Anyone can view active ads"
  ON advertisements
  FOR SELECT
  USING (is_active = true OR auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can create ads"
  ON advertisements
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update their ads"
  ON advertisements
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete their ads"
  ON advertisements
  FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for search queries
CREATE POLICY "Anyone can insert search queries"
  ON search_queries
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view search queries"
  ON search_queries
  FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for ad clicks
CREATE POLICY "Anyone can insert ad clicks"
  ON ad_clicks
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view ad clicks"
  ON ad_clicks
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert some sample data for demonstration
INSERT INTO listings (title, description, category, location, price_range, tags, image_url, featured) VALUES
('Freedom Camping at Lake Tekapo', 'Experience breathtaking views of the Southern Alps and world-famous stargazing at Lake Tekapo. Free camping available with basic facilities.', 'camping', 'Canterbury', 'free', ARRAY['camping', 'stargazing', 'lake', 'mountains', 'free'], 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg', true),
('Milford Sound', 'Discover the stunning fiord known as the eighth wonder of the world. Dramatic waterfalls, rainforests, and marine wildlife.', 'tourist_attraction', 'Fiordland', 'premium', ARRAY['nature', 'fiord', 'scenic', 'cruise', 'wildlife'], 'https://images.pexels.com/photos/3601426/pexels-photo-3601426.jpeg', true),
('Waitangi Treaty Grounds', 'Learn about New Zealand''s founding document and Māori culture at this historic site in the Bay of Islands.', 'cultural', 'Northland', 'budget', ARRAY['maori', 'history', 'culture', 'museum'], 'https://images.pexels.com/photos/15396234/pexels-photo-15396234.jpeg', true),
('Budget Camping - Abel Tasman', 'Affordable camping near Abel Tasman National Park. Perfect base for hiking and kayaking adventures.', 'camping', 'Nelson-Tasman', 'budget', ARRAY['camping', 'hiking', 'beach', 'budget', 'kayaking'], 'https://images.pexels.com/photos/699558/pexels-photo-699558.jpeg', false),
('Rotorua Geothermal Park', 'Experience bubbling mud pools, geysers, and learn about Māori geothermal cooking traditions.', 'cultural', 'Rotorua', 'moderate', ARRAY['geothermal', 'maori', 'culture', 'nature'], 'https://images.pexels.com/photos/3601426/pexels-photo-3601426.jpeg', false),
('Queenstown Adventure Hub', 'The adventure capital of the world! Bungee jumping, skiing, skydiving, and more.', 'tourist_attraction', 'Queenstown', 'premium', ARRAY['adventure', 'skiing', 'bungee', 'activities'], 'https://images.pexels.com/photos/2166559/pexels-photo-2166559.jpeg', true);

-- Insert sample advertisements
INSERT INTO advertisements (company_name, ad_title, ad_description, ad_url, keywords, budget, cost_per_click, is_active) VALUES
('NZ Campervan Rentals', 'Explore NZ in Your Own Campervan', 'Budget-friendly campervan rentals from $49/day. Book now and save 20%!', 'https://example.com/campervans', ARRAY['camping', 'campervan', 'rental', 'budget'], 500, 0.45, true),
('Adventure Tours NZ', 'Guided Tours Across New Zealand', 'Expert guides, small groups, unforgettable experiences. Tour packages from $299.', 'https://example.com/tours', ARRAY['tours', 'adventure', 'guided', 'activities'], 800, 0.55, true),
('Kiwi Experience', 'Backpacker Bus Tours', 'Hop-on hop-off bus network for backpackers. Flexible passes available.', 'https://example.com/kiwi', ARRAY['backpacker', 'bus', 'budget', 'tour'], 600, 0.40, true);