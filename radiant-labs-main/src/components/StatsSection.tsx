import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Award, Users, Clock, FlaskConical, TrendingUp, Globe, Shield, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const iconMap: Record<string, any> = {
  FlaskConical, Award, Users, Clock, TrendingUp, Globe, Shield, Zap,
};

const defaultStats = [
  { icon: 'FlaskConical', value: 1000, suffix: '+', label: 'Products', description: 'Reference Standards' },
  { icon: 'Users', value: 500, suffix: '+', label: 'Clients', description: 'Worldwide Partners' },
  { icon: 'Clock', value: 15, suffix: '+', label: 'Years', description: 'Industry Experience' },
  { icon: 'Award', value: 99.8, suffix: '%', label: 'Purity', description: 'Quality Guarantee' },
];

const useCountUp = (end: number, duration: number = 2000, start: boolean = false) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number;
    let animationFrame: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(easeOutQuart * end);
      if (progress < 1) animationFrame = requestAnimationFrame(animate);
    };
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, start]);
  return count;
};

const StatCard = ({ stat, index, isVisible }: { stat: any; index: number; isVisible: boolean }) => {
  const count = useCountUp(Number(stat.value), 2000, isVisible);
  const formattedValue = stat.value % 1 !== 0 ? count.toFixed(1) : Math.floor(count);
  const Icon = iconMap[stat.icon] || FlaskConical;

  return (
    <motion.div
      className="relative group"
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={isVisible ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 50, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 80, damping: 15, delay: index * 0.15 }}
    >
      <motion.div
        className="relative bg-card rounded-2xl p-8 border border-border/50 overflow-hidden"
        whileHover={{ y: -8, borderColor: 'hsl(var(--primary) / 0.3)', boxShadow: '0 20px 40px -15px hsl(var(--primary) / 0.15)' }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        <motion.div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5" initial={{ opacity: 0 }} whileHover={{ opacity: 1 }} transition={{ duration: 0.3 }} />
        <div className="relative z-10">
          <motion.div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 text-primary mb-4" whileHover={{ scale: 1.2, rotate: [0, -15, 15, 0] }} transition={{ duration: 0.4 }}>
            <Icon className="w-7 h-7" />
          </motion.div>
          <div className="flex items-baseline gap-1 mb-1">
            <span className="text-4xl md:text-5xl font-bold text-foreground font-display tabular-nums">{formattedValue}</span>
            <span className="text-2xl md:text-3xl font-bold text-primary">{stat.suffix}</span>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">{stat.label}</h3>
          <p className="text-sm text-muted-foreground">{stat.description}</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const StatsSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [stats, setStats] = useState(defaultStats);

  useEffect(() => {
    supabase.from('stats').select('*').order('sort_order').then(({ data }) => {
      if (data && data.length > 0) setStats(data);
    });
  }, []);

  return (
    <section ref={sectionRef} className="py-16 bg-background relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div className="absolute top-1/2 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity }} />
        <motion.div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl" animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }} transition={{ duration: 8, repeat: Infinity }} />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <motion.div className="text-center mb-12" initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }} transition={{ duration: 0.6 }}>
          <span className="text-sm font-bold text-accent uppercase tracking-widest mb-2 block">By The Numbers</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground font-display">Trusted by Industry Leaders</h2>
        </motion.div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCard key={stat.label} stat={stat} index={index} isVisible={isInView} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
