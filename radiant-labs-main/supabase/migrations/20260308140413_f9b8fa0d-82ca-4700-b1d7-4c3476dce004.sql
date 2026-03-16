ALTER TABLE public.contact_info ADD COLUMN IF NOT EXISTS linkedin_url text DEFAULT NULL;
ALTER TABLE public.contact_info ADD COLUMN IF NOT EXISTS instagram_url text DEFAULT NULL;
ALTER TABLE public.contact_info ADD COLUMN IF NOT EXISTS facebook_url text DEFAULT NULL;