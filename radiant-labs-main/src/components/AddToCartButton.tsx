import { useState } from 'react';
import { ShoppingCart, Check, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { Product } from '@/data/products';
import { cn } from '@/lib/utils';

interface AddToCartButtonProps {
  product: Product;
  variant?: 'default' | 'icon' | 'full';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

const AddToCartButton = ({
  product,
  variant = 'default',
  size = 'default',
  className,
}: AddToCartButtonProps) => {
  const { addToCart, isInCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = isInCart(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    addToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const iconVariants = {
    initial: { scale: 0, rotate: -180 },
    animate: { scale: 1, rotate: 0 },
    exit: { scale: 0, rotate: 180 }
  };

  if (variant === 'icon') {
    return (
      <Button
        variant={inCart ? 'default' : 'outline'}
        size="icon"
      className={cn(
        'transition-all duration-300 overflow-hidden',
        inCart && 'bg-accent hover:bg-accent/90 border-accent text-accent-foreground',
        justAdded && 'scale-110',
        className
      )}
        onClick={handleAdd}
        aria-label={`Add ${product.name} to cart`}
      >
        <AnimatePresence mode="wait">
          {justAdded || inCart ? (
            <motion.div
              key="check"
              variants={iconVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Check className="w-4 h-4" />
            </motion.div>
          ) : (
            <motion.div
              key="plus"
              variants={iconVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Plus className="w-4 h-4" />
            </motion.div>
          )}
        </AnimatePresence>
      </Button>
    );
  }

  if (variant === 'full') {
    return (
      <Button
      className={cn(
        'w-full transition-all duration-300 overflow-hidden',
        inCart && 'bg-accent hover:bg-accent/90 text-accent-foreground',
        justAdded && 'scale-[1.02]',
        className
      )}
      size={size}
        onClick={handleAdd}
      >
        <AnimatePresence mode="wait">
          {justAdded ? (
            <motion.span
              key="added"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex items-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <Check className="w-4 h-4 mr-2" />
              </motion.div>
              Added to Cart
            </motion.span>
          ) : inCart ? (
            <motion.span
              key="incart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center"
            >
              <Check className="w-4 h-4 mr-2" />
              In Cart - Add More
            </motion.span>
          ) : (
            <motion.span
              key="add"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    );
  }

  return (
    <Button
      variant={inCart ? 'default' : 'outline'}
      size={size}
      className={cn(
        'transition-all duration-300 overflow-hidden',
        inCart && 'bg-accent hover:bg-accent/90 border-accent text-accent-foreground',
        justAdded && 'scale-105',
        className
      )}
      onClick={handleAdd}
    >
      <AnimatePresence mode="wait">
        {justAdded ? (
          <motion.span
            key="added"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex items-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <Check className="w-4 h-4 mr-2" />
            </motion.div>
            Added!
          </motion.span>
        ) : inCart ? (
          <motion.span
            key="incart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center"
          >
            <Check className="w-4 h-4 mr-2" />
            In Cart
          </motion.span>
        ) : (
          <motion.span
            key="add"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Add to Cart
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
};

export default AddToCartButton;
