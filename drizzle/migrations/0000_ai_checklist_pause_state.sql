CREATE TABLE public.ai_checklist_state (
  id text PRIMARY KEY,
  status integer NOT NULL,
  message text NOT NULL,
  paused_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_checklist_state TO service_role;
ALTER TABLE public.ai_checklist_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service manages AI pause state" ON public.ai_checklist_state FOR ALL TO service_role USING (true) WITH CHECK (true);