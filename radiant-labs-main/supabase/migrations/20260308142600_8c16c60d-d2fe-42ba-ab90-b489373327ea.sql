
CREATE TABLE public.about_core_values (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  icon TEXT NOT NULL DEFAULT 'Shield',
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.about_services_overview (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  icon TEXT NOT NULL DEFAULT 'FlaskConical',
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Seed default core values
INSERT INTO public.about_core_values (icon, title, description, sort_order) VALUES
('Shield', 'Quality First', 'Every product meets international quality standards with 99.8%+ purity guarantee.', 0),
('Truck', 'Fast Delivery', '24-72 hours shipping for in-stock products with worldwide cold-chain logistics.', 1),
('Users', 'Client Focus', 'Dedicated support team ensuring your research never stops. 500+ satisfied clients worldwide.', 2),
('Globe', 'Global Reach', 'Serving pharmaceutical companies, research labs, and academic institutions across the globe.', 3);

-- Seed default services overview
INSERT INTO public.about_services_overview (icon, title, description, sort_order) VALUES
('Atom', 'Custom Synthesis', 'Impurities, Isomers, Nitrosamines & Complex Molecules tailored to your exact specifications.', 0),
('FlaskConical', 'Impurity Standards', 'High-quality impurity reference standards & secondary standards. HPLC grade with certified purity.', 1),
('Microscope', 'Analytical Services', 'Method development & validation, impurity isolation, chiral separation, degradation & stability studies.', 2),
('GraduationCap', 'Training Programs', 'Theory & practical training with live samples. From 1-day workshops to 3-month internships.', 3),
('Package', 'Lab Logistics', 'Solvents, reagents, plasticsware, and glassware supply for laboratories (bulk orders).', 4);
