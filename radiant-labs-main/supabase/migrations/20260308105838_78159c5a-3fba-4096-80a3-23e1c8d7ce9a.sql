
-- Stats table
CREATE TABLE public.stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'FlaskConical',
  value numeric NOT NULL DEFAULT 0,
  suffix text DEFAULT '+',
  label text NOT NULL,
  description text,
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Testimonials table
CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text,
  company text,
  content text NOT NULL,
  rating int DEFAULT 5,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- FAQ table
CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Seed default stats
INSERT INTO public.stats (icon, value, suffix, label, description, sort_order) VALUES
  ('FlaskConical', 1000, '+', 'Products', 'Reference Standards', 0),
  ('Users', 500, '+', 'Clients', 'Worldwide Partners', 1),
  ('Clock', 15, '+', 'Years', 'Industry Experience', 2),
  ('Award', 99.8, '%', 'Purity', 'Quality Guarantee', 3);

-- Seed default testimonials
INSERT INTO public.testimonials (name, role, company, content, rating) VALUES
  ('Dr. Rajesh Kumar', 'R&D Director', 'PharmaCorp India', 'NCRL has been our trusted partner for impurity standards. Their quality and turnaround time are exceptional.', 5),
  ('Sarah Mitchell', 'Quality Manager', 'BioGen Laboratories', 'The custom synthesis services from NCRL exceeded our expectations. Highly professional team with excellent technical expertise.', 5),
  ('Dr. Amit Sharma', 'Chief Scientist', 'Medico Research', 'We''ve been working with NCRL for over 3 years. Their commitment to quality and timely delivery is unmatched.', 5);

-- Seed default FAQs
INSERT INTO public.faqs (question, answer, sort_order) VALUES
  ('What types of impurity standards do you offer?', 'We offer a comprehensive range of pharmaceutical impurity standards including process impurities, degradation impurities, metabolites, and genotoxic impurities. All our standards come with Certificate of Analysis (COA) and are synthesized following stringent quality protocols.', 0),
  ('What is your typical turnaround time for custom synthesis?', 'Our standard turnaround time for custom synthesis projects ranges from 4-8 weeks depending on the complexity of the molecule. For urgent requirements, we offer expedited services with faster delivery times.', 1),
  ('Do you provide Certificate of Analysis (COA) with your products?', 'Yes, every product we ship includes a detailed Certificate of Analysis (COA) that covers identity confirmation, purity assessment, and other relevant characterization data including NMR, HPLC, and MS analysis.', 2),
  ('What are your shipping options?', 'We offer worldwide shipping through reputable carriers with proper cold-chain handling when required. Express delivery options are available for urgent orders.', 3),
  ('Can you handle confidential or proprietary projects?', 'Absolutely. We maintain strict confidentiality for all client projects. We''re happy to sign NDAs and implement additional security measures as required for sensitive projects.', 4),
  ('What is your minimum order quantity?', 'Our minimum order quantity varies by product type. For catalog items, we typically offer quantities starting from 10mg. For custom synthesis projects, minimum quantities depend on the specific requirements.', 5);
