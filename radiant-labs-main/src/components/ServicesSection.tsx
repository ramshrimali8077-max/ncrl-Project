import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Atom, FlaskConical, Microscope, GraduationCap, Package, Wrench, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const iconMap: Record<string, any> = {
  Atom, FlaskConical, Microscope, GraduationCap, Package, Wrench,
};

const defaultServices = [
  { title: 'Custom Synthesis', description: 'Impurities, Isomers, Nitrosamines & Complex Molecules tailored to your specifications with 24-72 hours shipping for in-stock products.', icon: 'Atom', accent: 'blue' as const },
  { title: 'Impurity Standards', description: 'High-quality impurity reference standards & secondary standards. HPLC grade with certified purity levels.', icon: 'FlaskConical', accent: 'green' as const },
  { title: 'Analytical Services', description: 'Method development & validation, impurity isolation & chiral separation, degradation & stability studies using HPLC, LCMS, GC, PREP HPLC, TGA, FTIR.', icon: 'Microscope', accent: 'blue' as const },
  { title: 'Hands-on Training', description: 'Theory & practical training with live samples. From 1-day workshops to 3-month internships.', icon: 'GraduationCap', accent: 'green' as const },
  { title: 'Lab Logistics', description: 'Laboratory logistic supplier for solvents, reagents, plasticsware, and glassware (bulk orders).', icon: 'Package', accent: 'blue' as const },
];

const ServicesSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [services, setServices] = useState(defaultServices);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.from('services').select('*').order('created_at').then(({ data }) => {
      if (data && data.length > 0) {
        setServices(data.map((s, i) => ({
          title: s.title,
          description: s.description || '',
          icon: s.icon || 'Wrench',
          accent: (i % 2 === 0 ? 'blue' : 'green') as 'blue' | 'green',
        })));
      }
    });
  }, []);

  return (
    <section id="services" className="services-futuristic py-24 lg:py-32" ref={sectionRef}>
      <div className="container mx-auto px-4 relative z-10">
        <motion.div className="text-center mb-16 lg:mb-20" initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }} transition={{ duration: 0.6 }}>
          <motion.span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 border" style={{ background: 'linear-gradient(135deg, hsl(199 89% 48% / 0.1), hsl(158 64% 52% / 0.1))', borderColor: 'hsl(199 89% 48% / 0.3)', color: 'hsl(199 89% 48%)' }} whileHover={{ scale: 1.05 }}>
            Our Expertise
          </motion.span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold font-display mb-4" style={{ color: 'hsl(0 0% 98%)' }}>
            Comprehensive Research <span className="neon-text">Services</span>
          </h2>
          <p className="max-w-2xl mx-auto text-base lg:text-lg" style={{ color: 'hsl(215 20% 65%)' }}>
            Cutting-edge solutions for pharmaceutical research and development
          </p>
        </motion.div>

        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${services.length <= 5 ? 'xl:grid-cols-5' : 'xl:grid-cols-4'} gap-6`}>
          {services.map((service, index) => {
            const IconComp = iconMap[service.icon] || Wrench;
            return (
              <motion.div
                key={service.title + index}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 50, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 80, damping: 12, delay: index * 0.1 }}
                whileHover={{ y: -8, transition: { type: 'spring', stiffness: 300 } }}
                className="group service-card relative"
              >
                <div className="relative mb-6">
                  <motion.div className="absolute inset-0 rounded-xl blur-xl" initial={{ opacity: 0, scale: 0.8 }} whileHover={{ opacity: 1, scale: 1.2 }} transition={{ duration: 0.3 }} style={{ background: service.accent === 'green' ? 'hsl(158 64% 52% / 0.4)' : 'hsl(199 89% 48% / 0.4)' }} />
                  <motion.div className="neon-icon relative" whileHover={{ rotate: [0, -10, 10, -5, 0], scale: 1.15 }} transition={{ duration: 0.5 }} style={{ background: service.accent === 'green' ? 'linear-gradient(135deg, hsl(158 64% 52% / 0.15), hsl(199 89% 48% / 0.1))' : 'linear-gradient(135deg, hsl(199 89% 48% / 0.15), hsl(158 64% 52% / 0.1))' }}>
                    <IconComp className="w-7 h-7" style={{ color: service.accent === 'green' ? 'hsl(158 64% 52%)' : 'hsl(199 89% 48%)' }} />
                  </motion.div>
                </div>
                <h3 className="text-xl font-bold mb-3 transition-colors duration-300" style={{ color: 'hsl(0 0% 98%)' }}>{service.title}</h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: 'hsl(215 20% 65%)' }}>{service.description}</p>
                <motion.div className="absolute top-0 right-0 w-20 h-20" initial={{ opacity: 0.3 }} whileHover={{ opacity: 0.6 }} style={{ background: `radial-gradient(circle at top right, ${service.accent === 'green' ? 'hsl(158 64% 52% / 0.3)' : 'hsl(199 89% 48% / 0.3)'}, transparent 70%)` }} />
              </motion.div>
            );
          })}
        </div>

        <motion.div className="mt-12 lg:mt-16 flex flex-col items-center gap-4" initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }} transition={{ duration: 0.6, delay: 0.5 }}>
          <p className="text-center text-sm" style={{ color: 'hsl(215 20% 65%)' }}>
            Need any of these services? Submit your requirements and our experts will get back to you.
          </p>
          <motion.button
            onClick={() => navigate('/research-services')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all"
            style={{ background: 'linear-gradient(135deg, hsl(199 89% 48%), hsl(158 64% 52%))', color: 'hsl(0 0% 98%)' }}
            whileHover={{ scale: 1.05, boxShadow: '0 8px 30px hsl(199 89% 48% / 0.4)' }}
            whileTap={{ scale: 0.98 }}
          >
            Request Research Services <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>

        <motion.div className="mt-10 flex justify-center" initial={{ scaleX: 0 }} animate={isInView ? { scaleX: 1 } : { scaleX: 0 }} transition={{ duration: 0.8, delay: 0.7 }}>
          <div className="w-32 h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(199 89% 48% / 0.5), hsl(158 64% 52% / 0.5), transparent)' }} />
        </motion.div>
      </div>
    </section>
  );
};

export default ServicesSection;
