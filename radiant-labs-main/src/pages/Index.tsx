import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import StatsSection from '@/components/StatsSection';
import ServicesSection from '@/components/ServicesSection';
import ProductsSection from '@/components/ProductsSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import AboutSection from '@/components/AboutSection';
import FAQSection from '@/components/FAQSection';
import ContactFormSection from '@/components/ContactFormSection';
import Footer from '@/components/Footer';
import PageLoader from '@/components/PageLoader';
import ChatBot from '@/components/ChatBot';

const Index = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial load
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <PageLoader isLoading={isLoading} />
      <Helmet>
        <title>NCRL - Narayan Chem Research & Laboratory | Custom Synthesis & Impurity Standards</title>
        <meta
          name="description"
          content="NCRL - Narayan Chem Research & Laboratory: Trusted partner in custom synthesis, impurity standards, and analytical services for Pharma R&D. ISO certified with fast shipping."
        />
        <meta
          name="keywords"
          content="chemical research, impurity standards, custom synthesis, analytical services, pharma R&D, NCRL, pharmaceutical testing"
        />
        <link rel="canonical" href="https://ncrl.in" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://ncrl.in/#organization",
                "name": "Narayan Chem Research & Laboratory",
                "alternateName": "NCRL",
                "url": "https://ncrl.in",
                "logo": "https://co-ncrl.lovable.app/og-image.png",
                "description": "Trusted partner in custom synthesis, impurity standards, and analytical services for Pharma R&D.",
                "address": {
                  "@type": "PostalAddress",
                  "addressRegion": "Gujarat",
                  "addressCountry": "IN"
                },
                "contactPoint": [
                  {
                    "@type": "ContactPoint",
                    "email": "info@ncrl.in",
                    "telephone": "+919876543210",
                    "contactType": "sales"
                  }
                ],
                "sameAs": []
              },
              {
                "@type": "WebSite",
                "@id": "https://ncrl.in/#website",
                "url": "https://ncrl.in",
                "name": "NCRL - Narayan Chem Research & Laboratory",
                "publisher": { "@id": "https://ncrl.in/#organization" }
              },
              {
                "@type": "WebPage",
                "@id": "https://ncrl.in/#webpage",
                "url": "https://ncrl.in",
                "name": "NCRL - Custom Synthesis & Impurity Standards",
                "isPartOf": { "@id": "https://ncrl.in/#website" },
                "about": { "@id": "https://ncrl.in/#organization" },
                "description": "Trusted partner in custom synthesis, impurity standards, and analytical services for Pharma R&D."
              }
            ]
          })}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <HeroSection />
          <StatsSection />
          <ServicesSection />
          <ProductsSection />
          <TestimonialsSection />
          <AboutSection />
          <FAQSection />
          <ContactFormSection />
        </main>
        <Footer />
        <ChatBot />
      </div>
    </>
  );
};

export default Index;
