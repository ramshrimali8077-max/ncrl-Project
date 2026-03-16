import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Mail, Phone, MapPin, Loader2, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { sendEnquiryEmails } from '@/lib/emailService';
import { useFormConfig } from '@/hooks/use-form-config';
import DynamicFormFields from '@/components/DynamicFormFields';

const ContactFormSection = () => {
  const [contact, setContact] = useState<{
    email?: string;
    phone?: string;
    address?: string;
  } | null>(null);

  const { config } = useFormConfig('contact');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    supabase.from('contact_info').select('*').limit(1).single().then(({ data }) => {
      if (data) setContact(data);
    });
  }, []);

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await supabase.from('contact_enquiries').insert([{
        name: formData.name || '',
        email: formData.email || '',
        phone: formData.phone || null,
        company: formData.company || null,
        subject: formData.subject || null,
        message: formData.message || '',
      }]);

      try {
        await sendEnquiryEmails(
          { name: formData.name, email: formData.email, company: formData.company, phone: formData.phone, message: formData.message },
          []
        );
      } catch {}

      setSubmitted(true);
      toast({
        title: 'Message Sent!',
        description: config?.success_message || 'Thank you for reaching out. We\'ll get back to you within 24-48 hours.',
      });

      setTimeout(() => {
        setSubmitted(false);
        setFormData({});
      }, 4000);
    } catch {
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again or contact us directly.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-card relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--accent)) 0%, transparent 70%)' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-primary/10 text-primary border border-primary/20">
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold font-display text-foreground mb-4">
            {config?.title || 'Contact Us & Request Quote'}
          </h2>
          <p className="max-w-2xl mx-auto text-muted-foreground">
            {config?.description || 'Have questions or need a custom quote? Fill out the form below or reach out directly.'}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-10 max-w-6xl mx-auto">
          {/* Contact Info */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="bg-primary rounded-2xl p-8 text-primary-foreground">
              <h3 className="text-xl font-bold mb-6">Reach Us Directly</h3>
              <div className="space-y-5">
                <a href={`mailto:${contact?.email || 'nchemresearchlab@gmail.com'}`} className="flex items-start gap-4 hover:opacity-80 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-primary-foreground/15 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Email</p>
                    <p className="text-primary-foreground/80 text-sm">{contact?.email || 'nchemresearchlab@gmail.com'}</p>
                  </div>
                </a>
                <a href={`tel:${contact?.phone || '+917046066957'}`} className="flex items-start gap-4 hover:opacity-80 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-primary-foreground/15 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Phone</p>
                    <p className="text-primary-foreground/80 text-sm">{contact?.phone || '+91 70460 66957'}</p>
                  </div>
                </a>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-foreground/15 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Address</p>
                    <p className="text-primary-foreground/80 text-sm">{contact?.address || 'Block No: 487, Near Hero Show Room, Muval, Ta: Padra, Di - Vadodara, Gujarat India-391430'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-muted/50 rounded-2xl p-6 border border-border/50">
              <h4 className="font-bold text-foreground mb-3">Looking for products?</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Browse our catalog, add items to cart, and submit a quote request.
              </p>
              <div className="flex flex-col gap-2">
                <Button variant="default" size="sm" className="w-full" asChild>
                  <Link to="/inventory">Browse Catalog <ArrowRight className="w-4 h-4 ml-1" /></Link>
                </Button>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link to="/cart">View Quote Cart <ArrowRight className="w-4 h-4 ml-1" /></Link>
                </Button>
              </div>
            </div>

            <Button variant="glass" size="lg" className="w-full" asChild>
              <Link to="/about">Learn About NCRL <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center rounded-2xl bg-accent/5 border border-accent/20"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                  className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-6"
                >
                  <CheckCircle className="w-10 h-10 text-accent" />
                </motion.div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Message Sent!</h3>
                <p className="text-muted-foreground">{config?.success_message || 'We\'ll get back to you within 24-48 hours.'}</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-background rounded-2xl p-8 border border-border/50 shadow-lg space-y-5">
                {config?.fields ? (
                  <DynamicFormFields fields={config.fields} formData={formData} onChange={handleChange} />
                ) : (
                  <div className="text-center py-4 text-muted-foreground">Loading form...</div>
                )}
                <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="w-4 h-4 mr-2" /> {config?.submit_button_text || 'Send Message'}</>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Or submit a detailed quote via our <Link to="/cart" className="text-primary hover:underline font-medium">Quote Request page</Link>
                </p>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactFormSection;
