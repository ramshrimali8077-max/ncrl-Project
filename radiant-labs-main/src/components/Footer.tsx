// Site footer component
import { useEffect, useState } from 'react';
import { Linkedin, Instagram, Facebook, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import ncrlLogo from '@/assets/ncrl-logo.png';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [contact, setContact] = useState<{
    email?: string;
    phone?: string;
    address?: string;
    linkedin_url?: string;
    instagram_url?: string;
    facebook_url?: string;
  } | null>(null);

  useEffect(() => {
    supabase.from('contact_info').select('*').limit(1).single().then(({ data }) => {
      if (data) setContact(data);
    });
  }, []);

  const footerLinks = {
    products: [
      { name: 'Impurity Standards', href: '#products' },
      { name: 'Isomers & Metabolites', href: '#' },
      { name: 'Nitrosamines', href: '#' },
      { name: 'API Reference', href: '#' },
    ],
    services: [
      { name: 'Custom Synthesis', href: '#services' },
      { name: 'Analytical Services', href: '#services' },
      { name: 'Training Programs', href: '#' },
      { name: 'Method Development', href: '#' },
    ],
    company: [
      { name: 'About Us', href: '/about' },
      { name: 'Our Team', href: '/about' },
      { name: 'Certifications', href: '/about' },
      { name: 'Careers', href: '#' },
    ],
  };

  return (
    <footer className="bg-foreground text-primary-foreground/80">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <a href="#home" className="inline-block mb-6">
              <img src={ncrlLogo} alt="NCRL - Narayan Chem Research & Laboratory" className="h-14 w-auto brightness-0 invert" />
            </a>
            <p className="text-primary-foreground/70 mb-6 max-w-sm leading-relaxed">
              Narayan Chem Research & Laboratory - Your trusted partner in custom synthesis, impurity standards, and analytical services for Pharma R&D.
            </p>
            <div className="space-y-3 mb-6">
              <a href={`mailto:${contact?.email || 'nchemresearchlab@gmail.com'}`} className="flex items-center gap-3 hover:text-accent transition-colors">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{contact?.email || 'nchemresearchlab@gmail.com'}</span>
              </a>
              <a href={`tel:${contact?.phone || '+917046066957'}`} className="flex items-center gap-3 hover:text-accent transition-colors">
                <Phone className="w-4 h-4" />
                <span className="text-sm">{contact?.phone || '+91 70460 66957'}</span>
              </a>
              <a href="https://www.ncrl.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-accent transition-colors">
                <Globe className="w-4 h-4" />
                <span className="text-sm">www.ncrl.com</span>
              </a>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{contact?.address || 'Block No: 487, Near Hero Show Room, Muval, Ta: Padra, Di - Vadodara, Gujarat India-391430'}</span>
              </div>
            </div>
            <div className="flex gap-3">
              {[
                { Icon: Linkedin, url: contact?.linkedin_url || '#' },
                { Icon: Instagram, url: contact?.instagram_url || '#' },
                { Icon: Facebook, url: contact?.facebook_url || '#' },
              ].map(({ Icon, url }, index) => (
                <a key={index} href={url} target={url !== '#' ? '_blank' : undefined} rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-all duration-300">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-primary-foreground mb-4">Products</h4>
            <ul className="space-y-3">
              {footerLinks.products.map((link) => (
                <li key={link.name}><a href={link.href} className="text-sm hover:text-accent transition-colors">{link.name}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-primary-foreground mb-4">Services</h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.name}><a href={link.href} className="text-sm hover:text-accent transition-colors">{link.name}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-primary-foreground mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}><a href={link.href} className="text-sm hover:text-accent transition-colors">{link.name}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-primary-foreground/60">© {currentYear} Narayan Chem Research & Laboratory. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
