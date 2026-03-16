import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Send, Loader2, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { sendEnquiryEmails } from '@/lib/emailService';
import { useAuth } from '@/hooks/use-auth';
import { useFormConfig } from '@/hooks/use-form-config';
import DynamicFormFields from '@/components/DynamicFormFields';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const BulkEnquiry = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { config } = useFormConfig('bulk_enquiry');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.product_name || !formData.quantity) {
      return toast.error('Please fill in all required fields');
    }
    setSubmitting(true);
    const { error } = await supabase.from('bulk_enquiries').insert([{
      name: formData.name,
      email: formData.email,
      phone: formData.phone || null,
      company: formData.company || null,
      product_name: formData.product_name,
      quantity: formData.quantity,
      purity_required: formData.purity_required || null,
      delivery_timeline: formData.delivery_timeline || null,
      message: formData.message || null,
      user_id: user?.id || null,
    }]);
    setSubmitting(false);
    if (error) {
      toast.error('Failed to submit enquiry. Please try again.');
    } else {
      toast.success(config?.success_message || 'Bulk enquiry submitted successfully!');
      try {
        await sendEnquiryEmails(
          { name: formData.name, email: formData.email, company: formData.company, phone: formData.phone, message: `Bulk Enquiry - Product: ${formData.product_name}, Qty: ${formData.quantity}\n\n${formData.message || ''}` },
          []
        );
      } catch {}
      setFormData({});
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Bulk / Custom Synthesis Enquiry | NCRL</title>
        <meta name="description" content="Submit a bulk or custom synthesis enquiry to NCRL for pharmaceutical impurities, reference standards, and more." />
      </Helmet>
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" /> Home
          </Button>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <FlaskConical className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">{config?.title || 'Bulk / Custom Synthesis Enquiry'}</h1>
            <p className="text-muted-foreground">{config?.description || 'Need a custom compound or bulk quantity? Fill out the form below and our team will get back to you within 24 hours.'}</p>
          </div>

          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Enquiry Details</CardTitle>
              <CardDescription>Fields marked with * are required</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                {config?.fields ? (
                  <DynamicFormFields fields={config.fields} formData={formData} onChange={handleChange} />
                ) : (
                  <div className="text-center py-4 text-muted-foreground">Loading form...</div>
                )}
                <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                  {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4 mr-2" /> {config?.submit_button_text || 'Submit Enquiry'}</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BulkEnquiry;
