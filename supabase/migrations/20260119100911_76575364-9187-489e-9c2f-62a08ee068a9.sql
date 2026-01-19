-- Add type column to seo_entries
ALTER TABLE public.seo_entries
ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'general';

-- Create kpi_goals table
CREATE TABLE public.kpi_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id TEXT NOT NULL,
  metric_key TEXT NOT NULL,
  target_value NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.kpi_goals ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX kpi_goals_unique_idx ON public.kpi_goals (user_id, property_id, metric_key);
CREATE INDEX kpi_goals_user_id_idx ON public.kpi_goals (user_id);

CREATE POLICY "Users can view own kpi goals"
ON public.kpi_goals
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own kpi goals"
ON public.kpi_goals
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own kpi goals"
ON public.kpi_goals
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own kpi goals"
ON public.kpi_goals
FOR DELETE
USING (auth.uid() = user_id);

-- Create site_members table
CREATE TABLE public.site_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view site members"
ON public.site_members
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = site_members.property_id
    AND sm.user_id = auth.uid()
  )
);

CREATE POLICY "Owners can manage site members"
ON public.site_members
FOR INSERT
WITH CHECK (
  (auth.uid() = user_id AND role = 'owner')
  OR EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = site_members.property_id
    AND sm.user_id = auth.uid()
    AND sm.role = 'owner'
  )
);

CREATE POLICY "Owners can update site members"
ON public.site_members
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = site_members.property_id
    AND sm.user_id = auth.uid()
    AND sm.role = 'owner'
  )
);

CREATE POLICY "Owners can delete site members"
ON public.site_members
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = site_members.property_id
    AND sm.user_id = auth.uid()
    AND sm.role = 'owner'
  )
);

CREATE INDEX site_members_property_idx ON public.site_members (property_id);
CREATE INDEX site_members_user_idx ON public.site_members (user_id);

-- Update seo_entries RLS policies
DROP POLICY IF EXISTS "Users can view their own SEO entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Users can create their own SEO entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Users can update their own SEO entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Users can delete their own SEO entries" ON public.seo_entries;

CREATE POLICY "Members can view seo entries"
ON public.seo_entries
FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = seo_entries.property_id
    AND sm.user_id = auth.uid()
  )
);

CREATE POLICY "Members can insert seo entries"
ON public.seo_entries
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = seo_entries.property_id
    AND sm.user_id = auth.uid()
  )
);

CREATE POLICY "Members can update seo entries"
ON public.seo_entries
FOR UPDATE
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = seo_entries.property_id
    AND sm.user_id = auth.uid()
  )
);

CREATE POLICY "Members can delete seo entries"
ON public.seo_entries
FOR DELETE
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.site_members sm
    WHERE sm.property_id = seo_entries.property_id
    AND sm.user_id = auth.uid()
  )
);