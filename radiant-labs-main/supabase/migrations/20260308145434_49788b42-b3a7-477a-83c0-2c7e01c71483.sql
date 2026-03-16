ALTER TABLE public.about_content 
ADD COLUMN IF NOT EXISTS hero_title text DEFAULT 'Trusted Partner in Pharma R&D',
ADD COLUMN IF NOT EXISTS hero_overlay_opacity numeric DEFAULT 70,
ADD COLUMN IF NOT EXISTS hero_cta_text text DEFAULT 'Explore Our Catalog',
ADD COLUMN IF NOT EXISTS hero_cta_link text DEFAULT '/inventory';