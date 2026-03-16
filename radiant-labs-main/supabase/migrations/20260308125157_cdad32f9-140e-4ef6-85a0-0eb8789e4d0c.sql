ALTER TABLE public.products 
  ADD COLUMN IF NOT EXISTS cas_number text,
  ADD COLUMN IF NOT EXISTS molecular_weight text,
  ADD COLUMN IF NOT EXISTS purity text,
  ADD COLUMN IF NOT EXISTS synonyms text[],
  ADD COLUMN IF NOT EXISTS in_stock boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS storage_conditions text DEFAULT 'Store at room temperature';