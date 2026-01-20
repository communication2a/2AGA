-- Create function to check if site already has members
CREATE OR REPLACE FUNCTION public.site_has_members(p_property_id TEXT)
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
  );
END;
$$;

-- Update INSERT policy to allow first owner or existing owners to add members
DROP POLICY IF EXISTS "Owners can manage site members" ON public.site_members;

CREATE POLICY "Owners can manage site members"
ON public.site_members
FOR INSERT
WITH CHECK (
  (auth.uid() = user_id AND role = 'owner' AND NOT public.site_has_members(property_id))
  OR public.is_site_owner(property_id)
);