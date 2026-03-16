-- ============================================
-- NCRL Full Schema Migration Script
-- Run this in your new Supabase project's SQL Editor
-- ============================================

-- Step 1: Create custom enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Step 2: Create all tables

CREATE TABLE public.home_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hero_title text,
  hero_subtitle text,
  hero_image text,
  hero_images jsonb DEFAULT '[]'::jsonb,
  cta_text text,
  cta_link text,
  features jsonb
);

CREATE TABLE public.about_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  description text,
  image text,
  mission text,
  vision text,
  hero_title text DEFAULT 'Trusted Partner in Pharma R&D',
  hero_cta_text text DEFAULT 'Explore Our Catalog',
  hero_cta_link text DEFAULT '/inventory',
  hero_overlay_opacity numeric DEFAULT 70,
  team_members jsonb
);

CREATE TABLE public.about_certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_core_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  icon text NOT NULL DEFAULT 'Shield',
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_url text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year text NOT NULL,
  title text NOT NULL,
  description text,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_quality_commitments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_services_overview (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  icon text NOT NULL DEFAULT 'FlaskConical',
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  phone text,
  address text,
  map_link text,
  working_hours text,
  linkedin_url text,
  instagram_url text,
  facebook_url text,
  website_url text
);

CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  icon text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value numeric NOT NULL DEFAULT 0,
  suffix text DEFAULT '+',
  icon text NOT NULL DEFAULT 'FlaskConical',
  description text,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text,
  company text,
  content text NOT NULL,
  rating integer DEFAULT 5,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.footer_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL,
  name text NOT NULL,
  href text NOT NULL DEFAULT '#',
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.site_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.form_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_name text NOT NULL,
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  success_message text DEFAULT 'Thank you! Your submission has been received.',
  submit_button_text text DEFAULT 'Submit',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text,
  cas_number text,
  molecular_formula text,
  molecular_weight text,
  molecular_structure_image text,
  purity text,
  price numeric,
  show_price boolean NOT NULL DEFAULT true,
  in_stock boolean NOT NULL DEFAULT true,
  storage_conditions text DEFAULT 'Store at room temperature',
  synonyms text[],
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id),
  user_id uuid NOT NULL,
  user_name text NOT NULL,
  rating integer NOT NULL,
  review_text text,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE TABLE public.admin_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.admin_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL,
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  company text,
  phone text,
  products jsonb NOT NULL DEFAULT '[]'::jsonb,
  message text,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bulk_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  company text,
  product_name text NOT NULL,
  quantity text NOT NULL,
  purity_required text,
  delivery_timeline text,
  message text,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  company text,
  subject text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Step 3: Create functions

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

-- Step 4: Create trigger for auto-assigning user role
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 5: Enable RLS on protected tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

-- Step 6: RLS Policies

-- user_roles
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can read all roles" ON public.user_roles FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- admin_chat_messages
CREATE POLICY "Admins can read own chat messages" ON public.admin_chat_messages FOR SELECT TO authenticated USING (user_id = auth.uid() AND has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert own chat messages" ON public.admin_chat_messages FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete own chat messages" ON public.admin_chat_messages FOR DELETE TO authenticated USING (user_id = auth.uid() AND has_role(auth.uid(), 'admin'));

-- quote_requests
CREATE POLICY "Anyone can submit quote request" ON public.quote_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view own quotes" ON public.quote_requests FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all quotes" ON public.quote_requests FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update quotes" ON public.quote_requests FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete quotes" ON public.quote_requests FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- bulk_enquiries
CREATE POLICY "Anyone can submit enquiry" ON public.bulk_enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Users can view own enquiries" ON public.bulk_enquiries FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can view all enquiries" ON public.bulk_enquiries FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update enquiries" ON public.bulk_enquiries FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete enquiries" ON public.bulk_enquiries FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- contact_enquiries
CREATE POLICY "Anyone can insert contact enquiries" ON public.contact_enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins can view contact enquiries" ON public.contact_enquiries FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update contact enquiries" ON public.contact_enquiries FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete contact enquiries" ON public.contact_enquiries FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- admin_requests
CREATE POLICY "Anyone can submit admin request" ON public.admin_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view own request" ON public.admin_requests FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can view admin requests" ON public.admin_requests FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update admin requests" ON public.admin_requests FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete admin requests" ON public.admin_requests FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- product_reviews
CREATE POLICY "Anyone can read approved reviews" ON public.product_reviews FOR SELECT USING (approved = true);
CREATE POLICY "Authenticated users can submit reviews" ON public.product_reviews FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own reviews" ON public.product_reviews FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can delete own reviews" ON public.product_reviews FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can read all reviews" ON public.product_reviews FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update any review" ON public.product_reviews FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete any review" ON public.product_reviews FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- Step 7: Create storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('site-images', 'site-images', true);

-- Step 8: Make your admin user (replace with your actual user UUID after signup)
-- INSERT INTO public.user_roles (user_id, role) VALUES ('YOUR-USER-UUID-HERE', 'admin');

-- ============================================
-- DONE! Your schema is ready.
-- ============================================
