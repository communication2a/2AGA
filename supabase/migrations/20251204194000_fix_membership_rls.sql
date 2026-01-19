CREATE OR REPLACE FUNCTION public.is_site_member(p_property_id TEXT, p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM set_config('row_security', 'off', true);
  RETURN EXISTS (
    SELECT 1
    FROM public.site_members sm
    WHERE sm.property_id = p_property_id
      AND sm.user_id = p_user_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_site_owner(p_property_id TEXT, p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM set_config('row_security', 'off', true);
  RETURN EXISTS (
    SELECT 1
    FROM public.site_members sm
    WHERE sm.property_id = p_property_id
      AND sm.user_id = p_user_id
      AND sm.role = 'owner'
  );
END;
$$;

DROP POLICY IF EXISTS "Members can view site members" ON public.site_members;
DROP POLICY IF EXISTS "Owners can manage site members" ON public.site_members;
DROP POLICY IF EXISTS "Owners can update site members" ON public.site_members;
DROP POLICY IF EXISTS "Owners can delete site members" ON public.site_members;

CREATE POLICY "Members can view site members"
ON public.site_members
FOR SELECT
USING (public.is_site_member(property_id));

CREATE POLICY "Owners can manage site members"
ON public.site_members
FOR INSERT
WITH CHECK (
  (auth.uid() = user_id AND role = 'owner')
  OR public.is_site_owner(property_id)
);

CREATE POLICY "Owners can update site members"
ON public.site_members
FOR UPDATE
USING (public.is_site_owner(property_id));

CREATE POLICY "Owners can delete site members"
ON public.site_members
FOR DELETE
USING (public.is_site_owner(property_id));

DROP POLICY IF EXISTS "Members can view seo entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Members can insert seo entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Members can update seo entries" ON public.seo_entries;
DROP POLICY IF EXISTS "Members can delete seo entries" ON public.seo_entries;

CREATE POLICY "Members can view seo entries"
ON public.seo_entries
FOR SELECT
USING (
  auth.uid() = user_id
  OR public.is_site_member(property_id)
);

CREATE POLICY "Members can insert seo entries"
ON public.seo_entries
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND public.is_site_member(property_id)
);

CREATE POLICY "Members can update seo entries"
ON public.seo_entries
FOR UPDATE
USING (
  auth.uid() = user_id
  OR public.is_site_member(property_id)
);

CREATE POLICY "Members can delete seo entries"
ON public.seo_entries
FOR DELETE
USING (
  auth.uid() = user_id
  OR public.is_site_member(property_id)
);
