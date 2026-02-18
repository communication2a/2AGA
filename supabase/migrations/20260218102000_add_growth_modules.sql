CREATE TABLE IF NOT EXISTS public.site_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  clarity_project_id TEXT,
  clarity_enabled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(property_id)
);

ALTER TABLE public.site_integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view site integrations" ON public.site_integrations;
CREATE POLICY "Members can view site integrations"
ON public.site_integrations
FOR SELECT
USING (public.is_site_member(property_id));

DROP POLICY IF EXISTS "Owners can manage site integrations" ON public.site_integrations;
CREATE POLICY "Owners can manage site integrations"
ON public.site_integrations
FOR ALL
USING (public.is_site_owner(property_id))
WITH CHECK (public.is_site_owner(property_id));

CREATE TABLE IF NOT EXISTS public.alert_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled BOOLEAN NOT NULL DEFAULT true,
  traffic_drop_threshold INTEGER NOT NULL DEFAULT 20,
  ctr_drop_threshold INTEGER NOT NULL DEFAULT 15,
  bounce_rate_increase_threshold INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(property_id)
);

ALTER TABLE public.alert_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view alert settings" ON public.alert_settings;
CREATE POLICY "Members can view alert settings"
ON public.alert_settings
FOR SELECT
USING (public.is_site_member(property_id));

DROP POLICY IF EXISTS "Owners can manage alert settings" ON public.alert_settings;
CREATE POLICY "Owners can manage alert settings"
ON public.alert_settings
FOR ALL
USING (public.is_site_owner(property_id))
WITH CHECK (public.is_site_owner(property_id));

CREATE TABLE IF NOT EXISTS public.marketing_spend (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  spend_date DATE NOT NULL,
  channel TEXT NOT NULL,
  campaign TEXT,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.marketing_spend ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view marketing spend" ON public.marketing_spend;
CREATE POLICY "Members can view marketing spend"
ON public.marketing_spend
FOR SELECT
USING (public.is_site_member(property_id));

DROP POLICY IF EXISTS "Owners can manage marketing spend" ON public.marketing_spend;
CREATE POLICY "Owners can manage marketing spend"
ON public.marketing_spend
FOR ALL
USING (public.is_site_owner(property_id))
WITH CHECK (public.is_site_owner(property_id));

CREATE TABLE IF NOT EXISTS public.technical_seo_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  site_url TEXT NOT NULL,
  checked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  homepage_status INTEGER,
  robots_ok BOOLEAN,
  sitemap_ok BOOLEAN,
  notes TEXT
);

ALTER TABLE public.technical_seo_checks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view technical checks" ON public.technical_seo_checks;
CREATE POLICY "Members can view technical checks"
ON public.technical_seo_checks
FOR SELECT
USING (public.is_site_member(property_id));

DROP POLICY IF EXISTS "Owners can manage technical checks" ON public.technical_seo_checks;
CREATE POLICY "Owners can manage technical checks"
ON public.technical_seo_checks
FOR ALL
USING (public.is_site_owner(property_id))
WITH CHECK (public.is_site_owner(property_id));

CREATE INDEX IF NOT EXISTS marketing_spend_property_date_idx ON public.marketing_spend(property_id, spend_date DESC);
CREATE INDEX IF NOT EXISTS technical_checks_property_date_idx ON public.technical_seo_checks(property_id, checked_at DESC);
