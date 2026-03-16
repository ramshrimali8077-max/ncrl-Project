import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Award, Users, Clock, CheckCircle, FlaskConical, Microscope, Target, Eye, Shield,
  ArrowRight, Atom, GraduationCap, Package, Truck, Globe, Beaker, Star, MapPin, Phone, Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { supabase } from '@/integrations/supabase/client';
import labEquipment from '@/assets/lab-equipment.jpg';
import labGlassware from '@/assets/lab-glassware.jpg';
import hplcMachine from '@/assets/hplc-machine.jpg';
import aboutHeroBg from '@/assets/about-hero-bg.jpg';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
};

const AboutUs = () => {
  const [aboutData, setAboutData] = useState<any>(null);
  const [contact, setContact] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [certificationsList, setCertificationsList] = useState<any[]>([]);
  const [dbCoreValues, setDbCoreValues] = useState<any[]>([]);
  const [dbServicesOverview, setDbServicesOverview] = useState<any[]>([]);
  const [qualityCommitments, setQualityCommitments] = useState<any[]>([]);
  const [galleryImages, setGalleryImages] = useState<any[]>([]);


  const iconMap: Record<string, any> = { Shield, Truck, Users, Globe, Atom, FlaskConical, Microscope, GraduationCap, Package, Award, Star, Target, Eye, Beaker, CheckCircle };

  useEffect(() => {
    supabase.from('about_content').select('*').limit(1).single().then(({ data }) => { if (data) setAboutData(data); });
    supabase.from('contact_info').select('*').limit(1).single().then(({ data }) => { if (data) setContact(data); });
    supabase.from('about_milestones').select('*').order('sort_order').then(({ data }) => { if (data) setMilestones(data); });
    supabase.from('about_equipment').select('*').order('sort_order').then(({ data }) => { if (data) setEquipmentList(data); });
    supabase.from('about_certifications').select('*').order('sort_order').then(({ data }) => { if (data) setCertificationsList(data); });
    supabase.from('about_core_values').select('*').order('sort_order').then(({ data }) => { if (data) setDbCoreValues(data); });
    supabase.from('about_services_overview').select('*').order('sort_order').then(({ data }) => { if (data) setDbServicesOverview(data); });
    supabase.from('about_quality_commitments').select('*').order('sort_order').then(({ data }) => { if (data) setQualityCommitments(data); });
    supabase.from('about_gallery_images').select('*').order('sort_order').then(({ data }) => { if (data) setGalleryImages(data); });
  }, []);

  const defaultMilestones = [
    { year: '2009', title: 'Founded', description: 'NCRL established in Vadodara, Gujarat.' },
    { year: '2012', title: 'ISO 9001 Certified', description: 'Achieved ISO 9001:2015 certification.' },
    { year: '2015', title: 'Expanded Catalog', description: 'Crossed 500+ reference standards.' },
    { year: '2018', title: 'Analytical Lab Setup', description: 'Set up full-scale analytical services lab.' },
    { year: '2021', title: 'Training Programs', description: 'Launched hands-on training programs.' },
    { year: '2024', title: '1000+ Products', description: 'Surpassed 1000+ products with 500+ clients globally.' },
  ];
  const displayMilestones = milestones.length > 0 ? milestones.map(m => ({ year: m.year, title: m.title, desc: m.description })) : defaultMilestones.map(m => ({ year: m.year, title: m.title, desc: m.description }));

  const defaultEquipment = ['HPLC', 'LCMS', 'GC', 'PREP HPLC', 'TGA', 'FTIR', 'NMR', 'UV-Visible Spectrophotometry', 'Karl Fischer Titrator', 'Dissolution Apparatus', 'Melting Point Apparatus', 'Polarimeter', 'pH Meter', 'Rotary Evaporator'];
  const displayEquipment = equipmentList.length > 0 ? equipmentList.map(e => e.name) : defaultEquipment;

  const defaultCertifications = ['ISO 9001:2015', 'GMP Certified', 'FDA Compliant', 'NABL Accredited'];
  const displayCertifications = certificationsList.length > 0 ? certificationsList.map(c => c.name) : defaultCertifications;

  const defaultCoreValues = [
    { icon: Shield, title: 'Quality First', desc: 'Every product meets international quality standards with 99.8%+ purity guarantee.' },
    { icon: Truck, title: 'Fast Delivery', desc: '24-72 hours shipping for in-stock products with worldwide cold-chain logistics.' },
    { icon: Users, title: 'Client Focus', desc: 'Dedicated support team ensuring your research never stops. 500+ satisfied clients worldwide.' },
    { icon: Globe, title: 'Global Reach', desc: 'Serving pharmaceutical companies, research labs, and academic institutions across the globe.' },
  ];
  const coreValues = dbCoreValues.length > 0
    ? dbCoreValues.map(cv => ({ icon: iconMap[cv.icon] || Shield, title: cv.title, desc: cv.description }))
    : defaultCoreValues;

  const defaultServices = [
    { icon: Atom, title: 'Custom Synthesis', desc: 'Impurities, Isomers, Nitrosamines & Complex Molecules tailored to your exact specifications.' },
    { icon: FlaskConical, title: 'Impurity Standards', desc: 'High-quality impurity reference standards & secondary standards. HPLC grade with certified purity.' },
    { icon: Microscope, title: 'Analytical Services', desc: 'Method development & validation, impurity isolation, chiral separation, degradation & stability studies.' },
    { icon: GraduationCap, title: 'Training Programs', desc: 'Theory & practical training with live samples. From 1-day workshops to 3-month internships.' },
    { icon: Package, title: 'Lab Logistics', desc: 'Solvents, reagents, plasticsware, and glassware supply for laboratories (bulk orders).' },
  ];
  const services = dbServicesOverview.length > 0
    ? dbServicesOverview.map(sv => ({ icon: iconMap[sv.icon] || FlaskConical, title: sv.title, desc: sv.description }))
    : defaultServices;

  const teamMembers = aboutData?.team_members || [
    { name: 'Dr. Rajesh Kumar', role: 'Director & Chief Scientist' },
    { name: 'Dr. Priya Sharma', role: 'Head of Quality Assurance' },
    { name: 'Amit Patel', role: 'Laboratory Manager' },
  ];

  return (
    <>
      <Helmet>
        <title>About Us - NCRL | Narayan Chem Research & Laboratory</title>
        <meta name="description" content="Learn about NCRL - 15+ years of excellence in custom synthesis, impurity standards, and analytical services for Pharma R&D. ISO certified with 1000+ products." />
        <link rel="canonical" href="https://ncrl.in/about" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        {/* Hero Banner with Background Image */}
        <section className="relative pt-24 pb-24 overflow-hidden">
          {/* Background image with overlay */}
          <div className="absolute inset-0">
            <img
              src={aboutData?.image || aboutHeroBg}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
          </div>
          {/* Floating particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-white/10"
                style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}
                animate={{ y: [0, -20, 0], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div className="max-w-4xl mx-auto text-center" initial="hidden" animate="visible">
              <motion.span variants={fadeUp} custom={0} className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-6 bg-white/10 text-white/90 border border-white/20 backdrop-blur-sm">
                About NCRL
              </motion.span>
              <motion.h1 variants={fadeUp} custom={1} className="text-4xl md:text-5xl lg:text-6xl font-bold font-display text-white mb-6 leading-tight">
                {aboutData?.hero_title || 'Trusted Partner in Pharma R&D'}
              </motion.h1>
              <motion.p variants={fadeUp} custom={2} className="text-lg md:text-xl text-white/80 max-w-3xl mx-auto mb-8 leading-relaxed">
                {aboutData?.description || 'Narayan Chem Research & Laboratory (NCRL) is a leading provider of custom synthesis, impurity reference standards, and analytical services. With 15+ years of experience, we deliver quality and compliance for pharmaceutical research worldwide.'}
              </motion.p>
              <motion.div variants={fadeUp} custom={3} className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="bg-[#e67e22] hover:bg-[#e67e22]/90 text-white shadow-lg shadow-[#e67e22]/30 hover:shadow-xl hover:-translate-y-0.5 transition-all" asChild>
                  <Link to={aboutData?.hero_cta_link || '/inventory'}>{aboutData?.hero_cta_text || 'Explore Our Catalog'} <ArrowRight className="w-4 h-4 ml-1" /></Link>
                </Button>
                <Button variant="glass" size="lg" className="bg-white/10 text-white border-white/20 hover:bg-white/20" asChild>
                  <a href="#contact-cta">Get In Touch</a>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Stats Strip with count-up animation */}
        <section className="py-10 bg-card border-b border-border/50">
          <div className="container mx-auto px-4">
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {[
                { icon: Package, value: '1000+', label: 'Products' },
                { icon: Users, value: '500+', label: 'Clients Worldwide' },
                { icon: Clock, value: '15+', label: 'Years Experience' },
                { icon: Award, value: '99.8%', label: 'Purity Guarantee' },
              ].map((stat) => (
                <motion.div key={stat.label} variants={scaleIn} className="flex items-center gap-3 justify-center">
                  <motion.div
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <stat.icon className="w-6 h-6 text-primary" />
                  </motion.div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Mission & Vision with background image */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <motion.div
                initial={{ opacity: 0, x: -30, rotateY: -5 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                whileHover={{ scale: 1.02 }}
                className="bg-card rounded-2xl p-8 border border-primary/15 shadow-sm"
              >
                <motion.div
                  className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#0f4c81] to-[#0f4c81]/70 flex items-center justify-center mb-5 shadow-lg shadow-[#0f4c81]/20"
                  whileHover={{ rotate: 10 }}
                  transition={{ type: 'spring' }}
                >
                  <Target className="w-7 h-7 text-white" />
                </motion.div>
                <h2 className="text-2xl font-bold text-foreground mb-4 font-display">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {aboutData?.mission || 'To provide the highest quality chemical reference standards, custom synthesis solutions, and analytical services that enable pharmaceutical companies and research institutions to achieve regulatory compliance and accelerate drug development processes.'}
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 30, rotateY: 5 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                whileHover={{ scale: 1.02 }}
                className="bg-card rounded-2xl p-8 border border-[#e67e22]/15 shadow-sm"
              >
                <motion.div
                  className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#e67e22] to-[#e67e22]/70 flex items-center justify-center mb-5 shadow-lg shadow-[#e67e22]/20"
                  whileHover={{ rotate: -10 }}
                  transition={{ type: 'spring' }}
                >
                  <Eye className="w-7 h-7 text-white" />
                </motion.div>
                <h2 className="text-2xl font-bold text-foreground mb-4 font-display">Our Vision</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {aboutData?.vision || 'To be the most trusted global partner for chemical reference standards and analytical services, recognized for our unwavering commitment to quality, innovation, and customer satisfaction in the pharmaceutical research industry.'}
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Lab Facilities Gallery - Futuristic Theme */}
        <section className="py-20 relative overflow-hidden" style={{ background: 'linear-gradient(180deg, hsl(222 47% 6%), hsl(222 47% 4%))' }}>
          {/* Grid overlay */}
          <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: 'linear-gradient(hsl(199 89% 48% / 0.03) 1px, transparent 1px), linear-gradient(90deg, hsl(199 89% 48% / 0.03) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />
          {/* Top neon line */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(199 89% 48% / 0.5), transparent)' }} />
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 border backdrop-blur-sm" style={{ background: 'hsl(199 89% 48% / 0.1)', color: 'hsl(199 89% 48%)', borderColor: 'hsl(199 89% 48% / 0.3)' }}>
                Our Facilities
              </span>
              <h2 className="text-3xl md:text-4xl font-bold font-display mb-3" style={{ color: 'hsl(199 89% 48%)', textShadow: '0 0 10px hsl(199 89% 48% / 0.5)' }}>
                State-of-the-Art Laboratory
              </h2>
              <p className="mt-3 max-w-2xl mx-auto" style={{ color: 'hsl(215 20% 65%)' }}>
                Equipped with advanced instruments and maintained to the highest standards for precision and reliability.
              </p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {(galleryImages.length > 0
                ? galleryImages.map(img => ({ src: img.image_url, title: img.title, desc: img.description || '' }))
                : [
                    { src: labEquipment, title: 'Analytical Laboratory', desc: 'Fully equipped analytical lab with cutting-edge instruments for precise testing and analysis.' },
                    { src: hplcMachine, title: 'HPLC & LCMS Systems', desc: 'High-performance liquid chromatography systems for accurate impurity profiling and method development.' },
                    { src: labGlassware, title: 'Synthesis & R&D Lab', desc: 'Custom synthesis facility with advanced glassware and equipment for complex molecule development.' },
                  ]
              ).map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="group relative rounded-2xl overflow-hidden transition-all duration-500"
                  style={{ background: 'linear-gradient(135deg, hsl(222 47% 12% / 0.9), hsl(222 47% 8% / 0.95))', border: '2px solid hsl(199 89% 48% / 0.35)' }}
                  whileHover={{ y: -8, transition: { duration: 0.3 } }}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={item.src}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                    />
                  </div>
                  {/* Neon glow overlay on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ boxShadow: 'inset 0 0 30px hsl(199 89% 48% / 0.15), 0 0 30px -10px hsl(199 89% 48% / 0.25)' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[hsl(222_47%_6%)] via-transparent to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="text-lg font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'hsl(199 89% 48% / 0.7)' }}>{item.desc}</p>
                  </div>
                  {/* Bottom neon accent line */}
                  <div className="absolute bottom-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'linear-gradient(90deg, transparent, hsl(199 89% 48% / 0.6), transparent)' }} />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Bottom neon line */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(158 64% 52% / 0.3), transparent)' }} />
        </section>

        {/* Core Values */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-card via-card to-background" />
          <div className="container mx-auto px-4 relative">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-primary/10 text-primary border border-primary/20">Why Choose Us</span>
              <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">Our Core Values</h2>
            </motion.div>
            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {coreValues.map((val) => (
                <motion.div key={val.title} variants={scaleIn}>
                  <Card className="h-full border-border/50 hover:shadow-xl hover:-translate-y-2 transition-all duration-500 group overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <CardContent className="p-6 text-center relative">
                      <motion.div
                        className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mx-auto mb-4"
                        whileHover={{ scale: 1.15, rotate: 8 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                      >
                        <val.icon className="w-7 h-7 text-primary" />
                      </motion.div>
                      <h3 className="text-lg font-bold text-foreground mb-2">{val.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{val.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Our Journey / Timeline */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-[#e67e22]/10 text-[#e67e22] border border-[#e67e22]/20">Our Journey</span>
              <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">Milestones & Growth</h2>
            </motion.div>
            <div className="max-w-4xl mx-auto relative">
              <motion.div
                className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-[#e67e22] to-primary"
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                style={{ transformOrigin: 'top' }}
              />
              {displayMilestones.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12, duration: 0.5 }}
                  className={`relative flex items-start mb-10 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} flex-row`}
                >
                  <div className={`hidden md:block md:w-1/2 ${i % 2 === 0 ? 'pr-12 text-right' : 'pl-12 text-left'}`}>
                    <motion.div
                      className="bg-card rounded-xl p-5 border border-border/50 shadow-sm hover:shadow-lg transition-shadow duration-300"
                      whileHover={{ scale: 1.03 }}
                    >
                      <h3 className="font-bold text-foreground mb-1">{m.title}</h3>
                      <p className="text-sm text-muted-foreground">{m.desc}</p>
                    </motion.div>
                  </div>
                  <motion.div
                    className="absolute left-8 md:left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-gradient-to-br from-[#0f4c81] to-[#e67e22] flex items-center justify-center z-10 shadow-lg shadow-primary/30"
                    whileHover={{ scale: 1.2 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <span className="text-xs font-bold text-white">{m.year.slice(2)}</span>
                  </motion.div>
                  <div className="md:hidden ml-16">
                    <div className="bg-card rounded-xl p-4 border border-border/50 shadow-sm">
                      <span className="text-xs font-bold text-primary">{m.year}</span>
                      <h3 className="font-bold text-foreground mb-1">{m.title}</h3>
                      <p className="text-sm text-muted-foreground">{m.desc}</p>
                    </div>
                  </div>
                  <div className="hidden md:block md:w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Overview with background image */}
        <section className="py-20 bg-card">
          <div className="container mx-auto px-4">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-primary/10 text-primary border border-primary/20">What We Do</span>
              <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">Comprehensive Services</h2>
            </motion.div>
            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {services.map((s) => (
                <motion.div key={s.title} variants={scaleIn}>
                  <Card className="h-full border-border/50 hover:shadow-xl hover:-translate-y-2 transition-all duration-500 group overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#e67e22]/0 to-[#e67e22]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <CardContent className="p-6 relative">
                      <motion.div
                        className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#e67e22]/15 to-[#e67e22]/5 flex items-center justify-center mb-4 group-hover:from-[#e67e22]/25 group-hover:to-[#e67e22]/10 transition-colors"
                        whileHover={{ scale: 1.1, rotate: -5 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                      >
                        <s.icon className="w-6 h-6 text-[#e67e22]" />
                      </motion.div>
                      <h3 className="text-lg font-bold text-foreground mb-2">{s.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
            <motion.div
              className="text-center mt-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Button size="lg" className="bg-gradient-to-r from-[#0f4c81] to-[#0f4c81]/80 hover:from-[#0f4c81]/90 hover:to-[#0f4c81]/70 shadow-lg shadow-[#0f4c81]/20 text-white" asChild>
                <Link to="/research-services">Request Research Services <ArrowRight className="w-4 h-4 ml-1" /></Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Lab Equipment & Certifications */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
              {/* Equipment */}
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-primary/10 text-primary border border-primary/20">Our Lab</span>
                <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground mb-6">Our Instruments</h2>
                <motion.div className="space-y-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}>
                  {displayEquipment.map((eq) => (
                    <motion.div
                      key={eq}
                      variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                      whileHover={{ x: 6, scale: 1.01 }}
                      className="flex items-center gap-3 bg-card rounded-lg p-3 border border-border/50 cursor-default hover:shadow-md transition-all duration-300"
                    >
                      <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.4 }}>
                        <CheckCircle className="w-5 h-5 text-[#e67e22] flex-shrink-0" />
                      </motion.div>
                      <span className="text-sm text-foreground font-medium">{eq}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>

              {/* Certifications */}
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-[#e67e22]/10 text-[#e67e22] border border-[#e67e22]/20">Quality</span>
                <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground mb-6">Certifications & Standards</h2>
                <motion.div className="grid grid-cols-2 gap-4 mb-8" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}>
                  {displayCertifications.map((cert) => (
                    <motion.div
                      key={cert}
                      variants={scaleIn}
                      whileHover={{ scale: 1.05, y: -4 }}
                      className="bg-gradient-to-br from-primary/8 to-primary/3 rounded-xl p-5 text-center border border-primary/10 hover:shadow-lg transition-all duration-300 cursor-default"
                    >
                      <motion.div whileHover={{ rotate: 15 }} transition={{ type: 'spring' }}>
                        <Award className="w-8 h-8 text-primary mx-auto mb-2" />
                      </motion.div>
                      <p className="font-semibold text-foreground text-sm">{cert}</p>
                    </motion.div>
                  ))}
                </motion.div>
                <motion.div
                  className="bg-gradient-to-br from-[#0f4c81]/10 to-[#e67e22]/10 rounded-2xl p-6 border border-primary/10"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <h3 className="font-bold text-foreground mb-3">Quality Commitment</h3>
                  <ul className="space-y-2">
                    {(qualityCommitments.length > 0
                      ? qualityCommitments.map(qc => qc.text)
                      : [
                          'Every product ships with Certificate of Analysis (COA)',
                          'NMR, HPLC, and MS analysis for identity confirmation',
                          'Strict adherence to ICH guidelines',
                          'Rigorous quality control at every stage',
                        ]
                    ).map((item, i) => (
                      <motion.li
                        key={item}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle className="w-4 h-4 text-[#e67e22] mt-0.5 flex-shrink-0" />
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-20 bg-card">
          <div className="container mx-auto px-4">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-primary/10 text-primary border border-primary/20">Our People</span>
              <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">Meet the Team</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto mt-3">Our team of experienced chemists, analysts, and researchers are dedicated to delivering excellence in every project.</p>
            </motion.div>
            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {(Array.isArray(teamMembers) ? teamMembers : []).map((member: any, i: number) => (
                <motion.div key={member.name || i} variants={scaleIn}>
                  <Card className="border-border/50 hover:shadow-xl transition-all duration-500 text-center group overflow-hidden">
                    <CardContent className="p-6 relative">
                      <motion.div
                        className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0f4c81]/15 to-[#e67e22]/15 flex items-center justify-center mx-auto mb-4"
                        whileHover={{ scale: 1.1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                      >
                        <Users className="w-10 h-10 text-primary/60" />
                      </motion.div>
                      <h3 className="font-bold text-foreground">{member.name}</h3>
                      <p className="text-sm text-muted-foreground">{member.role}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Contact CTA with background image */}
        <section id="contact-cta" className="py-20 bg-[#0f4c81] relative overflow-hidden">
          {/* Animated accent orbs */}
          <motion.div
            className="absolute top-10 right-10 w-80 h-80 rounded-full opacity-15"
            style={{ background: 'radial-gradient(circle, #e67e22 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-10 left-10 w-60 h-60 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="container mx-auto px-4 relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl mx-auto"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-display">Ready to Work Together?</h2>
              <p className="text-lg text-white/80 mb-8">
                Contact us for custom synthesis, analytical services, or to request a quote. Our team responds within 24-48 hours.
              </p>
              <motion.div
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerContainer}
              >
                <motion.div variants={scaleIn}>
                  <Button size="lg" className="bg-[#e67e22] hover:bg-[#e67e22]/90 text-white shadow-lg shadow-[#e67e22]/30" asChild>
                    <Link to="/cart">Request a Quote <ArrowRight className="w-4 h-4 ml-1" /></Link>
                  </Button>
                </motion.div>
                <motion.div variants={scaleIn}>
                  <Button size="lg" className="bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-sm" asChild>
                    <Link to="/inventory">Browse Catalog</Link>
                  </Button>
                </motion.div>
              </motion.div>
              <motion.div
                className="flex flex-col sm:flex-row items-center justify-center gap-8 text-white/80"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
              >
                <a href={`mailto:${contact?.email || 'nchemresearchlab@gmail.com'}`} className="flex items-center gap-2 hover:text-[#e67e22] transition-colors">
                  <Mail className="w-5 h-5" />
                  <span>{contact?.email || 'nchemresearchlab@gmail.com'}</span>
                </a>
                <a href={`tel:${contact?.phone || '+917046066957'}`} className="flex items-center gap-2 hover:text-[#e67e22] transition-colors">
                  <Phone className="w-5 h-5" />
                  <span>{contact?.phone || '+91 70460 66957'}</span>
                </a>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>Vadodara, Gujarat, India</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <Footer />
        <ChatBot />
      </div>
    </>
  );
};

export default AboutUs;
