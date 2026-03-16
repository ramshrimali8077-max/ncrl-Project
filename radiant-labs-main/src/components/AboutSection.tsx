import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Award, Users, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

const defaultFeatures = [
  'High-quality impurity reference standards & secondary standards',
  'Custom synthesis of impurities, isomers, nitrosamines & complex molecules',
  'Analytical services (validations, HPLC, GC, UV analysis)',
  'Laboratory logistic supplier (solvents, reagents, plasticsware, glassware)',
  '24-72 hours shipping for in-stock products',
  'Theory & practical training with live samples',
];

const stats = [
  { icon: Award, value: '500+', label: 'Products' },
  { icon: Users, value: '150+', label: 'Clients' },
  { icon: Clock, value: '15+', label: 'Years' },
];

const AboutSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [aboutData, setAboutData] = useState<{
    title?: string;
    description?: string;
    mission?: string;
    vision?: string;
    image?: string;
  } | null>(null);

  useEffect(() => {
    supabase.from('about_content').select('*').limit(1).single().then(({ data }) => {
      if (data) setAboutData(data);
    });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" className="py-20 bg-card" ref={sectionRef}>
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className={`${isVisible ? 'animate-slide-left' : 'opacity-0'}`}>
            <h2 className="text-sm font-bold text-accent uppercase tracking-widest mb-3">
              About NCRL
            </h2>
            <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-6 leading-tight font-display">
              <span className="text-accent">Narayan Chem</span> Research{' '}
              <span className="text-primary">& Laboratory</span>
            </h3>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {aboutData?.description ||
                'NCRL is a trusted partner in quality and compliance. Providing reliable solutions for Pharma R&D, Chemical, Analytical Laboratories Logistics and Services. We specialize in cost-effective custom synthesis, impurity profiling, and analytical solutions that support regulatory-compliant research and enhance the accuracy of drug development processes.'}
            </p>

            {/* Mission & Vision from DB */}
            {(aboutData?.mission || aboutData?.vision) && (
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {aboutData?.mission && (
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/10">
                    <h4 className="font-bold text-foreground mb-1 text-xs uppercase tracking-widest text-primary">Mission</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{aboutData.mission}</p>
                  </div>
                )}
                {aboutData?.vision && (
                  <div className="bg-accent/5 rounded-xl p-4 border border-accent/10">
                    <h4 className="font-bold text-foreground mb-1 text-xs uppercase tracking-widest text-accent">Vision</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{aboutData.vision}</p>
                  </div>
                )}
              </div>
            )}

            {/* Features Grid */}
            <div className="grid sm:grid-cols-2 gap-3 mb-8">
              {defaultFeatures.map((feature, index) => (
                <div
                  key={feature}
                  className="flex items-start gap-2"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: `all 0.5s ease ${0.3 + index * 0.1}s`
                  }}
                >
                  <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                  <span className="text-foreground text-sm">{feature}</span>
                </div>
              ))}
            </div>

            <Button variant="default" size="lg" asChild>
              <Link to="/about">Learn More About Us</Link>
            </Button>
          </div>

          {/* Right Visual */}
          <div className={`${isVisible ? 'animate-slide-right' : 'opacity-0'}`}>
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="bg-primary/5 rounded-xl p-6 text-center border border-primary/10 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'scale(1)' : 'scale(0.9)',
                    transition: `all 0.5s ease ${0.5 + index * 0.15}s`
                  }}
                >
                  <stat.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Certifications */}
            <div
              className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 border border-primary/10"
              style={{
                opacity: isVisible ? 1 : 0,
                transition: 'all 0.5s ease 0.8s'
              }}
            >
              <h4 className="font-bold text-foreground mb-4">Our Certifications</h4>
              <div className="flex flex-wrap gap-3">
                {['ISO 9001:2015', 'GMP Certified', 'FDA Compliant', 'NABL Accredited'].map((cert) => (
                  <span
                    key={cert}
                    className="px-4 py-2 bg-card text-primary text-sm font-medium rounded-full border border-primary/20"
                  >
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
