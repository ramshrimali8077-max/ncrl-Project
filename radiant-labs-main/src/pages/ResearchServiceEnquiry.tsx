import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { Microscope, Send, Loader2, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useFormConfig } from '@/hooks/use-form-config';
import DynamicFormFields from '@/components/DynamicFormFields';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const defaultServiceTypes = [
  'Custom Synthesis (Impurities, Isomers, Nitrosamines)',
  'Impurity Reference Standards',
  'Analytical Services (HPLC, LCMS, GC, FTIR)',
  'Method Development & Validation',
  'Degradation & Stability Studies',
  'Chiral Separation & Impurity Isolation',
  'Hands-on Training & Workshops',
  'Lab Logistics (Solvents, Reagents, Glassware)',
];

const ResearchServiceEnquiry = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { config } = useFormConfig('research_service');
  const [submitting, setSubmitting] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const serviceTypes = config?.settings?.service_types?.length
    ? config.settings.service_types
    : defaultServiceTypes;

  const toggleService = (service: string) => {
    setSelectedServices(prev =>
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || selectedServices.length === 0) {
      return toast.error('Please fill in required fields and select at least one service');
    }

    setSubmitting(true);

    const { error } = await supabase.from('bulk_enquiries').insert([{
      name: formData.name,
      email: formData.email,
      phone: formData.phone || null,
      company: formData.company || null,
      product_name: `Research Services: ${selectedServices.join(', ')}`,
      quantity: 'N/A',
      purity_required: null,
      delivery_timeline: formData.timeline || null,
      message: `Designation: ${formData.designation || 'N/A'}\nBudget: ${formData.budget_range || 'N/A'}\n\nServices Requested:\n${selectedServices.map(s => `• ${s}`).join('\n')}\n\nAdditional Details:\n${formData.message || 'None'}`,
      user_id: user?.id || null,
      status: 'pending',
    }]);

    if (!error) {
      try {
        const { sendEnquiryEmails } = await import('@/lib/emailService');
        await sendEnquiryEmails(
          { name: formData.name, email: formData.email, company: formData.company, phone: formData.phone, message: `Services: ${selectedServices.join(', ')}\n${formData.message || ''}` },
          []
        );
      } catch {}
    }

    setSubmitting(false);

    if (error) {
      toast.error('Failed to submit enquiry. Please try again.');
    } else {
      toast.success(config?.success_message || 'Research service enquiry submitted!');
      setFormData({});
      setSelectedServices([]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Research Service Enquiry | NCRL</title>
        <meta name="description" content="Request comprehensive research services from NCRL — custom synthesis, analytical services, method development, training, and more." />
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
              <Microscope className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">{config?.title || 'Research Service Enquiry'}</h1>
            <p className="text-muted-foreground">{config?.description || 'Select the services you need and provide your details.'}</p>
          </div>

          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Service Request</CardTitle>
              <CardDescription>Fields marked with * are required</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Services Selection */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold">Select Services *</Label>
                  <div className="grid grid-cols-1 gap-3">
                    {serviceTypes.map(service => (
                      <label
                        key={service}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          selectedServices.includes(service)
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <Checkbox
                          checked={selectedServices.includes(service)}
                          onCheckedChange={() => toggleService(service)}
                        />
                        <span className="text-sm text-foreground">{service}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Dynamic Fields */}
                {config?.fields ? (
                  <DynamicFormFields fields={config.fields} formData={formData} onChange={handleChange} />
                ) : (
                  <div className="text-center py-4 text-muted-foreground">Loading form...</div>
                )}

                <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                  {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4 mr-2" /> {config?.submit_button_text || 'Submit Service Request'}</>}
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

export default ResearchServiceEnquiry;
