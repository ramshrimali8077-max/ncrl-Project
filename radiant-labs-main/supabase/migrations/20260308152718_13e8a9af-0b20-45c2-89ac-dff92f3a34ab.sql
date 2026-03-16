
CREATE TABLE public.form_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_name text UNIQUE NOT NULL,
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  success_message text DEFAULT 'Thank you! Your submission has been received.',
  submit_button_text text DEFAULT 'Submit',
  fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Insert default configurations for all 4 forms
INSERT INTO public.form_configurations (form_name, title, description, success_message, submit_button_text, fields, settings) VALUES
('contact', 'Contact Us & Request Quote', 'Have questions or need a custom quote? Fill out the form below or reach out directly.', 'Message Sent! We''ll get back to you within 24-48 hours.', 'Send Message', 
'[
  {"name":"name","label":"Full Name","placeholder":"Your name","type":"text","required":true,"help_text":"","sort_order":1,"visible":true,"grid_cols":1},
  {"name":"email","label":"Email","placeholder":"you@company.com","type":"email","required":true,"help_text":"","sort_order":2,"visible":true,"grid_cols":1},
  {"name":"phone","label":"Phone","placeholder":"+91 XXXXX XXXXX","type":"tel","required":false,"help_text":"","sort_order":3,"visible":true,"grid_cols":1},
  {"name":"company","label":"Company","placeholder":"Company name","type":"text","required":false,"help_text":"","sort_order":4,"visible":true,"grid_cols":1},
  {"name":"subject","label":"Subject","placeholder":"e.g. Custom Synthesis Enquiry, Pricing Request","type":"text","required":false,"help_text":"","sort_order":5,"visible":true,"grid_cols":2},
  {"name":"message","label":"Message","placeholder":"Tell us about your requirements...","type":"textarea","required":true,"help_text":"","sort_order":6,"visible":true,"grid_cols":2}
]'::jsonb,
'{"auto_reply_message":"Thank you for contacting NCRL. We will respond within 24-48 hours.","notification_email":"","send_auto_reply":true}'::jsonb),

('bulk_enquiry', 'Bulk / Custom Synthesis Enquiry', 'Need a custom compound or bulk quantity? Fill out the form below.', 'Bulk enquiry submitted successfully! We will get back to you soon.', 'Submit Enquiry',
'[
  {"name":"name","label":"Full Name","placeholder":"Your full name","type":"text","required":true,"help_text":"","sort_order":1,"visible":true,"grid_cols":1},
  {"name":"email","label":"Email","placeholder":"your@email.com","type":"email","required":true,"help_text":"","sort_order":2,"visible":true,"grid_cols":1},
  {"name":"phone","label":"Phone","placeholder":"+91 XXXXXXXXXX","type":"tel","required":false,"help_text":"","sort_order":3,"visible":true,"grid_cols":1},
  {"name":"company","label":"Company","placeholder":"Company name","type":"text","required":false,"help_text":"","sort_order":4,"visible":true,"grid_cols":1},
  {"name":"product_name","label":"Product / Compound Name","placeholder":"e.g. Metformin Impurity A","type":"text","required":true,"help_text":"","sort_order":5,"visible":true,"grid_cols":2},
  {"name":"quantity","label":"Quantity","placeholder":"e.g. 10g, 1kg","type":"text","required":true,"help_text":"","sort_order":6,"visible":true,"grid_cols":1},
  {"name":"purity_required","label":"Purity Required","placeholder":"Select purity","type":"select","required":false,"help_text":"","sort_order":7,"visible":true,"grid_cols":1,"options":["> 95%","> 98%","> 99%","> 99.5%","Custom"]},
  {"name":"delivery_timeline","label":"Delivery Timeline","placeholder":"Timeline","type":"select","required":false,"help_text":"","sort_order":8,"visible":true,"grid_cols":1,"options":["1-2 weeks","2-4 weeks","1-2 months","Flexible"]},
  {"name":"message","label":"Additional Requirements / Message","placeholder":"Any specific requirements...","type":"textarea","required":false,"help_text":"","sort_order":9,"visible":true,"grid_cols":2}
]'::jsonb,
'{"auto_reply_message":"Thank you for your bulk enquiry. Our team will contact you within 24 hours.","notification_email":"","send_auto_reply":true}'::jsonb),

('research_service', 'Research Service Enquiry', 'Select the services you need and provide your details.', 'Research service enquiry submitted! Our team will contact you within 24 hours.', 'Submit Service Request',
'[
  {"name":"name","label":"Full Name","placeholder":"Your full name","type":"text","required":true,"help_text":"","sort_order":1,"visible":true,"grid_cols":1},
  {"name":"email","label":"Email","placeholder":"your@email.com","type":"email","required":true,"help_text":"","sort_order":2,"visible":true,"grid_cols":1},
  {"name":"phone","label":"Phone","placeholder":"+91 XXXXXXXXXX","type":"tel","required":false,"help_text":"","sort_order":3,"visible":true,"grid_cols":1},
  {"name":"company","label":"Company / Institution","placeholder":"Company name","type":"text","required":false,"help_text":"","sort_order":4,"visible":true,"grid_cols":1},
  {"name":"designation","label":"Designation","placeholder":"e.g. Research Scientist","type":"text","required":false,"help_text":"","sort_order":5,"visible":true,"grid_cols":1},
  {"name":"budget_range","label":"Budget Range","placeholder":"Select budget","type":"select","required":false,"help_text":"","sort_order":6,"visible":true,"grid_cols":1,"options":["Under ₹50,000","₹50,000 - ₹2,00,000","₹2,00,000 - ₹5,00,000","₹5,00,000+","Flexible"]},
  {"name":"timeline","label":"Expected Timeline","placeholder":"Select timeline","type":"select","required":false,"help_text":"","sort_order":7,"visible":true,"grid_cols":2,"options":["Urgent (1-2 weeks)","2-4 weeks","1-2 months","3-6 months","Flexible"]},
  {"name":"message","label":"Project Details / Requirements","placeholder":"Describe your research requirements...","type":"textarea","required":false,"help_text":"","sort_order":8,"visible":true,"grid_cols":2}
]'::jsonb,
'{"auto_reply_message":"Thank you for your research service enquiry. Our experts will respond within 24 hours.","notification_email":"","send_auto_reply":true,"service_types":["Custom Synthesis (Impurities, Isomers, Nitrosamines)","Impurity Reference Standards","Analytical Services (HPLC, LCMS, GC, FTIR)","Method Development & Validation","Degradation & Stability Studies","Chiral Separation & Impurity Isolation","Hands-on Training & Workshops","Lab Logistics (Solvents, Reagents, Glassware)"]}'::jsonb),

('quote_request', 'Request Quote', 'Review your selected products and submit your quote request.', 'Enquiry Submitted Successfully! Our team will contact you within 24-48 hours.', 'Submit Enquiry',
'[
  {"name":"name","label":"Full Name","placeholder":"John Smith","type":"text","required":true,"help_text":"","sort_order":1,"visible":true,"grid_cols":2},
  {"name":"email","label":"Email Address","placeholder":"john@company.com","type":"email","required":true,"help_text":"","sort_order":2,"visible":true,"grid_cols":2},
  {"name":"company","label":"Company Name","placeholder":"Pharma Inc.","type":"text","required":true,"help_text":"","sort_order":3,"visible":true,"grid_cols":2},
  {"name":"phone","label":"Phone Number","placeholder":"+91 XXXXX XXXXX","type":"tel","required":false,"help_text":"","sort_order":4,"visible":true,"grid_cols":2},
  {"name":"message","label":"Additional Notes","placeholder":"Any specific requirements or questions...","type":"textarea","required":false,"help_text":"","sort_order":5,"visible":true,"grid_cols":2}
]'::jsonb,
'{"auto_reply_message":"Thank you for your quote request. We will respond within 24-48 business hours.","notification_email":"","send_auto_reply":true}'::jsonb);
