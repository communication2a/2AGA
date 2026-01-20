ALTER TABLE public.site_members
ADD COLUMN IF NOT EXISTS email TEXT;
