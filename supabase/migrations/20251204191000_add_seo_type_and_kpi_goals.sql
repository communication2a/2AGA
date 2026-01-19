ALTER TABLE public.seo_entries
ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'general';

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
