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

DROP POLICY IF EXISTS "Users can view own seo entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Users can insert own seo entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Users can update own seo entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Users can delete own seo entries" ON public.seo_entries;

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
