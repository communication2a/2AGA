-- Create seo_entries table for SEO diary functionality
CREATE TABLE IF NOT EXISTS public.seo_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  property_id TEXT NOT NULL,
  entry_date DATE NOT NULL,
  title TEXT NOT NULL,
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.seo_entries ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'seo_entries'
      AND policyname = 'Users can view their own SEO entries'
  ) THEN
    CREATE POLICY "Users can view their own SEO entries"
    ON public.seo_entries
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'seo_entries'
      AND policyname = 'Users can create their own SEO entries'
  ) THEN
    CREATE POLICY "Users can create their own SEO entries"
    ON public.seo_entries
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'seo_entries'
      AND policyname = 'Users can update their own SEO entries'
  ) THEN
    CREATE POLICY "Users can update their own SEO entries"
    ON public.seo_entries
    FOR UPDATE
    USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'seo_entries'
      AND policyname = 'Users can delete their own SEO entries'
  ) THEN
    CREATE POLICY "Users can delete their own SEO entries"
    ON public.seo_entries
    FOR DELETE
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- Create trigger for automatic timestamp updates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'update_seo_entries_updated_at'
  ) THEN
    CREATE TRIGGER update_seo_entries_updated_at
    BEFORE UPDATE ON public.seo_entries
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_seo_entries_user_id ON public.seo_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_seo_entries_property_id ON public.seo_entries(property_id);
CREATE INDEX IF NOT EXISTS idx_seo_entries_entry_date ON public.seo_entries(entry_date);
