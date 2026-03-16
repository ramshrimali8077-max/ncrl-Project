import { useState, useEffect } from 'react';
import { Star, Quote } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const defaultTestimonials = [
  { name: "Dr. Rajesh Kumar", role: "R&D Director", company: "PharmaCorp India", content: "NCRL has been our trusted partner for impurity standards. Their quality and turnaround time are exceptional.", rating: 5 },
  { name: "Sarah Mitchell", role: "Quality Manager", company: "BioGen Laboratories", content: "The custom synthesis services from NCRL exceeded our expectations. Highly professional team.", rating: 5 },
  { name: "Dr. Amit Sharma", role: "Chief Scientist", company: "Medico Research", content: "We've been working with NCRL for over 3 years. Their commitment to quality is unmatched.", rating: 5 },
];

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState(defaultTestimonials);

  useEffect(() => {
    supabase.from('testimonials').select('*').order('created_at').then(({ data }) => {
      if (data && data.length > 0) setTestimonials(data);
    });
  }, []);

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            What Our <span className="text-primary">Clients Say</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Trusted by leading pharmaceutical and research organizations worldwide
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-card rounded-xl p-6 shadow-lg border border-border hover:shadow-xl transition-all duration-300 relative">
              <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/20" />
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-accent text-accent" />
                ))}
              </div>
              <p className="text-muted-foreground mb-6 italic">"{testimonial.content}"</p>
              <div className="border-t border-border pt-4">
                <p className="font-semibold text-foreground">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                <p className="text-sm text-primary">{testimonial.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
