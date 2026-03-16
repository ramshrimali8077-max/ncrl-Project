import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

const defaultHeroImages = [
  'https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
  'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
  'https://images.unsplash.com/photo-1579165466741-7f35e4755660?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
];

const HeroSection = () => {
  const [parallaxOffset, setParallaxOffset] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [heroImages, setHeroImages] = useState<string[]>(defaultHeroImages);
  const [content, setContent] = useState<any>(null);

  useEffect(() => {
    supabase.from('home_content').select('*').limit(1).single().then(({ data }) => {
      if (data) {
        setContent(data);
        const dbImages = (data as any).hero_images;
        if (Array.isArray(dbImages) && dbImages.length > 0) {
          setHeroImages(dbImages);
        }
      }
    });
  }, []);

  // Auto-rotate images every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        setParallaxOffset(window.scrollY * 0.3);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const heroTitle = content?.hero_title || 'Be the Support Everyone';
  const heroSubtitle = content?.hero_subtitle || 'NCRL is a trusted partner in quality and compliance. Providing reliable solutions for Pharma R&D, Chemical, Analytical Laboratories Logistics and Services.';
  const ctaText = content?.cta_text || 'Browse Standards';
  const ctaLink = content?.cta_link || '/inventory';

  // Split title for styling - first line normal, second line accent
  const titleParts = heroTitle.split('\n');

  return (
    <section id="home" ref={heroRef} className="relative bg-primary text-primary-foreground py-24 lg:py-32 overflow-hidden">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentImageIndex}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImages[currentImageIndex]})`, y: parallaxOffset }}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 hero-overlay" />

      <motion.div
        className="container mx-auto px-4 relative z-10 flex flex-col lg:flex-row items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="lg:w-2/3 text-center lg:text-left">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-primary-foreground/20 text-primary-foreground/90 text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider mb-6 inline-block backdrop-blur-sm border border-primary-foreground/20"
          >
            ISO Certified Lab
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight font-display"
          >
            {titleParts.length > 1 ? (
              <>
                {titleParts[0]} <br />
                <motion.span className="text-accent inline-block" whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>
                  {titleParts[1]}
                </motion.span>
              </>
            ) : heroTitle}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-lg md:text-xl text-primary-foreground/85 mb-8 max-w-2xl leading-relaxed"
          >
            {heroSubtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
          >
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Button variant="hero" size="lg" className="group" asChild>
                <a href={ctaLink}>
                  {ctaText}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Button variant="glass" size="lg" asChild>
                <a href="#services">Analytical Services</a>
              </Button>
            </motion.div>
          </motion.div>
        </div>

        {/* Right Stats Card */}
        <motion.div
          className="hidden lg:block lg:w-1/3 pl-12"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <motion.div
            className="bg-primary-foreground/10 backdrop-blur-md rounded-2xl p-6 border border-primary-foreground/20"
            whileHover={{ y: -5, boxShadow: '0 20px 40px -15px rgba(0,0,0,0.3)' }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <motion.div className="flex items-center gap-4 mb-5" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 100 }}>
              <motion.div className="p-3 rounded-full" style={{ backgroundColor: 'hsl(142 76% 36% / 0.2)' }} whileHover={{ rotate: 10, scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}>
                <CheckCircle className="w-6 h-6" style={{ color: 'hsl(142 69% 58%)' }} />
              </motion.div>
              <div>
                <p className="text-2xl font-bold">100%</p>
                <p className="text-sm text-primary-foreground/70">Regulatory Compliant</p>
              </div>
            </motion.div>
            <motion.div className="flex items-center gap-4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7, type: 'spring', stiffness: 100 }}>
              <motion.div className="bg-accent/20 p-3 rounded-full" whileHover={{ rotate: -10, scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}>
                <Truck className="w-6 h-6 text-accent" />
              </motion.div>
              <div>
                <p className="text-2xl font-bold">24-72 Hrs</p>
                <p className="text-sm text-primary-foreground/70">Shipping for In-stock</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
