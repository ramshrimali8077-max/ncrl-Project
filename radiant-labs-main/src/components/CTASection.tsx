import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

const CTASection = () => {
  const [contact, setContact] = useState<{
    email?: string;
    phone?: string;
    address?: string;
  } | null>(null);

  useEffect(() => {
    supabase.from('contact_info').select('*').limit(1).single().then(({ data }) => {
      if (data) setContact(data);
    });
  }, []);

  return (
    <section id="contact" className="py-20 bg-primary relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--accent)) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--primary-foreground)) 0%, transparent 70%)' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-primary-foreground mb-6 font-display">
            Ready to Partner with Us?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Get in touch with our team of experts for custom synthesis, analytical services, or to request a quote for your research needs.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button variant="hero" size="xl" className="group" asChild>
              <Link to="/cart">
                Request a Quote
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button variant="glass" size="xl" asChild>
              <a href="/NCRL_Brochure.pdf" download="NCRL_Brochure.pdf">Download Catalog</a>
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-primary-foreground/80">
            <a href={`mailto:${contact?.email || 'info@ncrl.in'}`} className="flex items-center gap-2 hover:text-accent transition-colors">
              <Mail className="w-5 h-5" />
              <span>{contact?.email || 'info@ncrl.in'}</span>
            </a>
            <a href={`tel:${contact?.phone || '+919876543210'}`} className="flex items-center gap-2 hover:text-accent transition-colors">
              <Phone className="w-5 h-5" />
              <span>{contact?.phone || '+91 98765 43210'}</span>
            </a>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              <span>{contact?.address || 'Gujarat, India'}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
