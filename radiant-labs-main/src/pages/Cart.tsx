import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, Plus, Minus, ShoppingCart, Send, CheckCircle, 
  Loader2, ArrowLeft, Package, Sparkles, Home
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { toast } from '@/hooks/use-toast';
import { sendEnquiryEmails } from '@/lib/emailService';
import { useFormConfig } from '@/hooks/use-form-config';
import DynamicFormFields from '@/components/DynamicFormFields';
import MolecularDiagram from '@/components/MolecularDiagram';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const Cart = () => {
  const { items, removeFromCart, updateQuantity, clearCart, getTotalItems } = useCart();
  const { config } = useFormConfig('quote_request');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      toast({
        title: 'Cart is empty',
        description: 'Please add products before submitting an enquiry.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Save to database
      const productsData = items.map(item => ({
        name: item.product.name,
        cas: item.product.cas,
        quantity: item.quantity,
        id: item.product.id,
      }));

      await supabase.from('quote_requests').insert([{
        name: formData.name || '',
        email: formData.email || '',
        company: formData.company || null,
        phone: formData.phone || null,
        message: formData.message || null,
        products: productsData,
      }]);

      // Send email
      const result = await sendEnquiryEmails({ name: formData.name || '', email: formData.email || '', company: formData.company || '', phone: formData.phone || '', message: formData.message || '' }, items);

      if (result.success) {
        setIsSubmitted(true);
        toast({
          title: 'Enquiry Submitted!',
          description: 'Confirmation email sent. Our team will contact you within 24-48 hours.',
        });

        setTimeout(() => {
          clearCart();
          setFormData({});
        }, 3000);
      } else {
        // DB saved even if email fails
        setIsSubmitted(true);
        toast({
          title: 'Enquiry Received!',
          description: 'We have received your request. Our team will contact you soon.',
        });
        setTimeout(() => {
          clearCart();
          setFormData({});
        }, 3000);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again or contact us directly.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const itemCount = getTotalItems();

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Quote Request Cart | NCRL</title>
        <meta name="description" content="Review your selected products and submit a quote request to NCRL." />
      </Helmet>
      
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-center gap-3 mb-6">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/"><Home className="w-4 h-4 mr-2" /> Home</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/inventory"><Package className="w-4 h-4 mr-2" /> Catalog</Link>
            </Button>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm font-medium">Quote Request</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-display text-foreground mb-4">
              Your Enquiry Cart
            </h1>
            <p className="text-lg text-muted-foreground">
              Review your selected products and submit your quote request
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <AnimatePresence mode="wait">
            {isSubmitted ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="max-w-2xl mx-auto text-center py-20"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                  className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle className="w-12 h-12 text-accent" />
                </motion.div>
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-3xl font-bold text-foreground mb-4"
                >
                  Enquiry Submitted Successfully!
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-lg text-muted-foreground mb-8"
                >
                  Thank you for your interest. We've sent a confirmation to your email. 
                  Our team will contact you within 24-48 business hours.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                  <Button asChild>
                    <Link to="/inventory">
                      <Package className="w-4 h-4 mr-2" />
                      Browse More Products
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Home
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="cart"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid lg:grid-cols-3 gap-8"
              >
                {/* Cart Items */}
                <div className="lg:col-span-2">
                  <Card className="border-border/50 shadow-lg">
                    <CardHeader className="border-b border-border/50">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <ShoppingCart className="w-5 h-5 text-primary" />
                          Cart Items
                          {itemCount > 0 && (
                            <Badge variant="secondary">{itemCount} items</Badge>
                          )}
                        </CardTitle>
                        {items.length > 0 && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={clearCart}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Clear All
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {items.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex flex-col items-center justify-center py-16 text-center"
                        >
                          <motion.div
                            animate={{ y: [0, -8, 0] }}
                            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                            className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4"
                          >
                            <ShoppingCart className="w-10 h-10 text-muted-foreground" />
                          </motion.div>
                          <h3 className="text-xl font-semibold text-foreground mb-2">
                            Your cart is empty
                          </h3>
                          <p className="text-muted-foreground mb-6 max-w-sm">
                            Browse our extensive catalog and add products to request a quote.
                          </p>
                          <Button asChild>
                            <Link to="/inventory">
                              <Sparkles className="w-4 h-4 mr-2" />
                              Explore Catalog
                            </Link>
                          </Button>
                        </motion.div>
                      ) : (
                        <motion.div
                          variants={containerVariants}
                          initial="hidden"
                          animate="visible"
                          className="divide-y divide-border/50"
                        >
                          {items.map((item) => (
                            <motion.div
                              key={item.product.id}
                              variants={itemVariants}
                              layout
                              className="flex gap-4 p-6 hover:bg-muted/30 transition-colors"
                            >
                              <MolecularDiagram
                                cas={item.product.cas}
                                name={item.product.name}
                                size="md"
                                className="flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <Link 
                                  to={`/products/${item.product.id}`}
                                  className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 mb-1"
                                >
                                  {item.product.name}
                                </Link>
                                <p className="text-sm text-muted-foreground font-mono mb-3">
                                  CAS: {item.product.cas}
                                </p>
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="w-8 h-8 hover:bg-background"
                                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                    >
                                      <Minus className="w-4 h-4" />
                                    </Button>
                                    <motion.span
                                      key={item.quantity}
                                      initial={{ scale: 1.3 }}
                                      animate={{ scale: 1 }}
                                      className="w-10 text-center font-medium"
                                    >
                                      {item.quantity}
                                    </motion.span>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="w-8 h-8 hover:bg-background"
                                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                    >
                                      <Plus className="w-4 h-4" />
                                    </Button>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                    onClick={() => removeFromCart(item.product.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                              {item.product.inStock && (
                                <Badge variant="secondary" className="h-fit">
                                  In Stock
                                </Badge>
                              )}
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Enquiry Form */}
                <div className="lg:col-span-1">
                  <Card className="border-border/50 shadow-lg sticky top-24">
                    <CardHeader className="border-b border-border/50 bg-primary/5">
                      <CardTitle className="flex items-center gap-2">
                        <Send className="w-5 h-5 text-primary" />
                        Request Quote
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <form onSubmit={handleSubmitEnquiry} className="space-y-4">
                        {config?.fields ? (
                          <DynamicFormFields fields={config.fields} formData={formData} onChange={handleChange} />
                        ) : (
                          <div className="text-center py-4 text-muted-foreground">Loading form...</div>
                        )}

                        <Button
                          type="submit"
                          className="w-full"
                          size="lg"
                          disabled={isSubmitting || items.length === 0}
                        >
                          {isSubmitting ? (
                            <span className="flex items-center">
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Sending...
                            </span>
                          ) : (
                            <span className="flex items-center">
                              <Send className="w-4 h-4 mr-2" />
                              {config?.submit_button_text || 'Submit Enquiry'}
                            </span>
                          )}
                        </Button>

                        {items.length === 0 && (
                          <p className="text-sm text-muted-foreground text-center">
                            Add products to your cart to submit an enquiry
                          </p>
                        )}
                      </form>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Cart;
