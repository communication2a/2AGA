-- Map known Clarity project IDs (JWT sub) to token keys
UPDATE public.site_integrations
SET clarity_token_key = CASE
  WHEN clarity_project_id = '2672180772106237' THEN '2a Organisation'
  WHEN clarity_project_id = '2675331950334844' THEN '2AFNB'
  WHEN clarity_project_id = '2675330665658798' THEN '2AGROUP'
  WHEN clarity_project_id = '2675324475834339' THEN '2ARBNB'
  WHEN clarity_project_id = '2675331058576647' THEN '2ASTORAGE'
  ELSE clarity_token_key
END,
clarity_enabled = COALESCE(clarity_enabled, true),
updated_at = now();

-- Fallback: if still not configured, use default key so Sync API works immediately
UPDATE public.site_integrations
SET clarity_token_key = '2a Organisation',
clarity_enabled = true,
updated_at = now()
WHERE clarity_token_key IS NULL OR clarity_token_key = '';
