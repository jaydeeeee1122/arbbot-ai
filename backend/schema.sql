-- Create Opportunities Table
CREATE TABLE IF NOT EXISTS public.opportunities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    sku TEXT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    
    source_platform TEXT NOT NULL,
    target_platform TEXT NOT NULL,
    
    buy_price NUMERIC NOT NULL,
    sell_price NUMERIC NOT NULL,
    estimated_profit NUMERIC NOT NULL,
    confidence_score INTEGER DEFAULT 0,
    
    image_url TEXT,
    analysis TEXT,
    
    region TEXT NOT NULL DEFAULT 'US',
    currency TEXT NOT NULL DEFAULT 'USD',
    
    status TEXT DEFAULT 'FOUND', -- FOUND, ANALYZING, LISTED, SOLD
    
    aggregator_data JSONB -- Store nested data structure
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;

-- Create Policies
-- Allow anyone to read opportunities (for now, for the monitor)
CREATE POLICY "Allow public read access" ON public.opportunities FOR SELECT USING (true);

-- Allow authenticated users to insert (for the bot script acting as a user or anon)
CREATE POLICY "Allow public insert access" ON public.opportunities FOR INSERT WITH CHECK (true);

-- Allow updates
CREATE POLICY "Allow public update access" ON public.opportunities FOR UPDATE USING (true);
