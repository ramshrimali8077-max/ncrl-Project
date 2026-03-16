import { useState, useEffect } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { supabase } from '@/integrations/supabase/client';

const defaultFaqs = [
  { question: "What types of impurity standards do you offer?", answer: "We offer a comprehensive range of pharmaceutical impurity standards including process impurities, degradation impurities, metabolites, and genotoxic impurities." },
  { question: "What is your typical turnaround time for custom synthesis?", answer: "Our standard turnaround time ranges from 4-8 weeks depending on the complexity." },
  { question: "Do you provide Certificate of Analysis (COA)?", answer: "Yes, every product includes a detailed COA with NMR, HPLC, and MS analysis." },
];

const FAQSection = () => {
  const [faqs, setFaqs] = useState(defaultFaqs);

  useEffect(() => {
    supabase.from('faqs').select('*').order('sort_order').then(({ data }) => {
      if (data && data.length > 0) setFaqs(data);
    });
  }, []);

  return (
    <section id="faq" className="py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Frequently Asked <span className="text-primary">Questions</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions about our products and services
          </p>
        </div>
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="bg-card border border-border rounded-lg px-6 data-[state=open]:shadow-md transition-shadow">
                <AccordionTrigger className="text-left font-medium text-foreground hover:text-primary hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
