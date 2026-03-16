
CREATE TABLE public.admin_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.admin_requests ENABLE ROW LEVEL SECURITY;

-- Anyone can insert a request (on signup)
CREATE POLICY "Anyone can submit admin request" ON public.admin_requests
  FOR INSERT WITH CHECK (true);

-- Admins can view all requests
CREATE POLICY "Admins can view admin requests" ON public.admin_requests
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can update requests (approve/reject)
CREATE POLICY "Admins can update admin requests" ON public.admin_requests
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can delete requests
CREATE POLICY "Admins can delete admin requests" ON public.admin_requests
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Users can view their own request status
CREATE POLICY "Users can view own request" ON public.admin_requests
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());
