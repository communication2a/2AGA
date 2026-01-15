CREATE TABLE public.seo_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id TEXT NOT NULL,
  entry_date DATE NOT NULL,
  title TEXT NOT NULL,
  notes TEXT,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.seo_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own seo entries"
ON public.seo_entries
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own seo entries"
ON public.seo_entries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own seo entries"
ON public.seo_entries
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own seo entries"
ON public.seo_entries
FOR DELETE
USING (auth.uid() = user_id);

CREATE INDEX seo_entries_user_id_idx ON public.seo_entries (user_id);
CREATE INDEX seo_entries_property_date_idx ON public.seo_entries (property_id, entry_date);
