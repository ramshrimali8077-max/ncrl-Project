import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingCart, Send, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCart } from '@/contexts/CartContext';
import { useCartDrawer } from '@/contexts/CartDrawerContext';
import { toast } from '@/hooks/use-toast';
import { sendEnquiryEmails } from '@/lib/emailService';
import MolecularDiagram from '@/components/MolecularDiagram';

const itemVariants = {
  hidden: { opacity: 0, x: 20, scale: 0.95 },
  visible: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -20, scale: 0.95 }
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const fadeSlide = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
};

const CartDrawer = () => {
  const navigate = useNavigate();
  const { items, removeFromCart, updateQuantity, clearCart, getTotalItems } = useCart();
  const { isOpen, openCart, closeCart, shouldProceedToEnquiry, resetEnquiryFlag } = useCartDrawer();
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    message: '',
  });

  // Handle opening enquiry form when triggered from Get Quote buttons
  useEffect(() => {
    if (shouldProceedToEnquiry && isOpen) {
      setShowEnquiryForm(true);
      resetEnquiryFlag();
    }
  }, [shouldProceedToEnquiry, isOpen, resetEnquiryFlag]);

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await sendEnquiryEmails(formData, items);

      if (result.success) {
        setIsSubmitted(true);
        toast({
          title: 'Enquiry Submitted!',
          description: 'Confirmation email sent. Our team will contact you within 24-48 hours.',
        });

        setTimeout(() => {
          clearCart();
          setIsSubmitted(false);
          setShowEnquiryForm(false);
          setFormData({ name: '', email: '', company: '', phone: '', message: '' });
          closeCart();
        }, 2500);
      } else {
        toast({
          title: 'Submission Issue',
          description: result.error || 'Email delivery may be delayed. We have received your enquiry.',
          variant: 'destructive',
        });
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

  const handleOpenChange = (open: boolean) => {
    if (open) {
      openCart();
    } else {
      closeCart();
      setShowEnquiryForm(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative group">
          <ShoppingCart className="w-5 h-5 transition-transform group-hover:scale-110" />
          <AnimatePresence>
            {itemCount > 0 && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-accent text-accent-foreground">
                  {itemCount > 99 ? '99+' : itemCount}
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg flex flex-col overflow-hidden">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Enquiry Cart
            <AnimatePresence mode="wait">
              {items.length > 0 && (
                <motion.div
                  key="badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <Badge variant="secondary">{items.length} products</Badge>
                </motion.div>
              )}
            </AnimatePresence>
          </SheetTitle>
        </SheetHeader>

        <AnimatePresence mode="wait">
          {isSubmitted ? (
            <motion.div
              key="success"
              variants={fadeSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex-1 flex flex-col items-center justify-center gap-4 text-center"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center"
              >
                <CheckCircle className="w-10 h-10 text-accent" />
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl font-semibold text-foreground"
              >
                Enquiry Submitted!
              </motion.h3>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-muted-foreground"
              >
                Thank you for your interest. Our team will contact you shortly.
              </motion.p>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex gap-2 mt-2"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-accent"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                  />
                ))}
              </motion.div>
            </motion.div>
          ) : showEnquiryForm ? (
            <motion.form
              key="form"
              variants={fadeSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              onSubmit={handleSubmitEnquiry}
              className="flex-1 flex flex-col"
            >
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-4 py-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-muted/50 rounded-lg p-3 mb-4"
                  >
                    <p className="text-sm text-muted-foreground mb-2">Products in enquiry:</p>
                    <div className="space-y-1">
                      {items.map((item, index) => (
                        <motion.div
                          key={item.product.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + index * 0.05 }}
                          className="text-sm flex justify-between"
                        >
                          <span className="font-medium">{item.product.name}</span>
                          <span className="text-muted-foreground">×{item.quantity}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    className="grid gap-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {[
                      { id: 'name', label: 'Full Name *', type: 'text', placeholder: 'John Smith', required: true },
                      { id: 'email', label: 'Email Address *', type: 'email', placeholder: 'john@company.com', required: true },
                      { id: 'company', label: 'Company Name *', type: 'text', placeholder: 'Pharma Inc.', required: true },
                      { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (555) 123-4567', required: false },
                    ].map((field, index) => (
                      <motion.div
                        key={field.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 + index * 0.05 }}
                        className="grid gap-2"
                      >
                        <Label htmlFor={field.id}>{field.label}</Label>
                        <Input
                          id={field.id}
                          type={field.type}
                          required={field.required}
                          value={formData[field.id as keyof typeof formData]}
                          onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                          placeholder={field.placeholder}
                          className="transition-all focus:scale-[1.01]"
                        />
                      </motion.div>
                    ))}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.45 }}
                      className="grid gap-2"
                    >
                      <Label htmlFor="message">Additional Requirements</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Quantity needed, delivery timeline, special requirements..."
                        rows={3}
                        className="transition-all focus:scale-[1.01]"
                      />
                    </motion.div>
                  </motion.div>
                </div>
              </ScrollArea>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="border-t pt-4 mt-4 space-y-3"
              >
                <Button
                  type="submit"
                  className="w-full relative overflow-hidden group"
                  disabled={isSubmitting}
                >
                  <AnimatePresence mode="wait">
                    {isSubmitting ? (
                      <motion.span
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center"
                      >
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </motion.span>
                    ) : (
                      <motion.span
                        key="submit"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center"
                      >
                        <Send className="w-4 h-4 mr-2 transition-transform group-hover:translate-x-1" />
                        Submit Enquiry
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowEnquiryForm(false)}
                  disabled={isSubmitting}
                >
                  Back to Cart
                </Button>
              </motion.div>
            </motion.form>
          ) : items.length === 0 ? (
            <motion.div
              key="empty"
              variants={fadeSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex-1 flex flex-col items-center justify-center gap-4 text-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-full bg-muted flex items-center justify-center"
              >
                <ShoppingCart className="w-8 h-8 text-muted-foreground" />
              </motion.div>
              <h3 className="text-lg font-semibold text-foreground">Your cart is empty</h3>
              <p className="text-sm text-muted-foreground max-w-[250px]">
                Browse our catalog and add products to request a quote.
              </p>
              <Button variant="outline" onClick={() => closeCart()}>
                Browse Products
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="cart"
              variants={fadeSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex-1 flex flex-col"
            >
              <ScrollArea className="flex-1 pr-4">
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4 py-4"
                >
                  <AnimatePresence mode="popLayout">
                    {items.map((item) => (
                      <motion.div
                        key={item.product.id}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        layout
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className="flex gap-4 p-3 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                      >
                        <MolecularDiagram
                          cas={item.product.cas}
                          name={item.product.name}
                          size="sm"
                          className="flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground text-sm line-clamp-2 mb-1">
                            {item.product.name}
                          </h4>
                          <p className="text-xs text-muted-foreground font-mono mb-2">
                            CAS: {item.product.cas}
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="w-7 h-7 transition-transform hover:scale-110"
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <motion.span
                              key={item.quantity}
                              initial={{ scale: 1.3 }}
                              animate={{ scale: 1 }}
                              className="w-8 text-center text-sm font-medium"
                            >
                              {item.quantity}
                            </motion.span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="w-7 h-7 transition-transform hover:scale-110"
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0 transition-transform hover:scale-110"
                          onClick={() => removeFromCart(item.product.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </ScrollArea>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="border-t pt-4 mt-4 space-y-3"
              >
                <Button
                  className="w-full group"
                  onClick={() => {
                    closeCart();
                    navigate('/cart');
                  }}
                >
                  <Send className="w-4 h-4 mr-2 transition-transform group-hover:translate-x-1" />
                  Proceed to Enquiry
                </Button>
                <Button variant="outline" className="w-full group" onClick={clearCart}>
                  <Trash2 className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
                  Clear Cart
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
