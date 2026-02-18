ALTER TABLE public.site_integrations
ADD COLUMN IF NOT EXISTS clarity_token_key TEXT;
