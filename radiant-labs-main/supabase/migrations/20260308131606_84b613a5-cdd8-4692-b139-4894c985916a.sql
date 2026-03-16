
-- Create quote_requests table for cart-based enquiries
CREATE TABLE public.quote_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  message TEXT,
  products JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a quote request
CREATE POLICY "Anyone can submit quote request"
  ON public.quote_requests FOR INSERT
  WITH CHECK (true);

-- Users can view their own quote requests
CREATE POLICY "Users can view own quotes"
  ON public.quote_requests FOR SELECT
  USING (user_id = auth.uid());

-- Admins can view all
CREATE POLICY "Admins can view all quotes"
  ON public.quote_requests FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- Admins can update
CREATE POLICY "Admins can update quotes"
  ON public.quote_requests FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

-- Admins can delete
CREATE POLICY "Admins can delete quotes"
  ON public.quote_requests FOR DELETE
  USING (has_role(auth.uid(), 'admin'));
