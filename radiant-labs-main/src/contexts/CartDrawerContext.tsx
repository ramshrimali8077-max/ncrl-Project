import { createContext, useContext, useState, ReactNode } from 'react';

interface CartDrawerContextType {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openEnquiry: () => void;
  shouldProceedToEnquiry: boolean;
  resetEnquiryFlag: () => void;
}

const CartDrawerContext = createContext<CartDrawerContextType | undefined>(undefined);

export const CartDrawerProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldProceedToEnquiry, setShouldProceedToEnquiry] = useState(false);

  const openCart = () => {
    setIsOpen(true);
  };

  const closeCart = () => {
    setIsOpen(false);
    setShouldProceedToEnquiry(false);
  };

  const openEnquiry = () => {
    setShouldProceedToEnquiry(true);
    setIsOpen(true);
  };

  const resetEnquiryFlag = () => {
    setShouldProceedToEnquiry(false);
  };

  return (
    <CartDrawerContext.Provider
      value={{
        isOpen,
        openCart,
        closeCart,
        openEnquiry,
        shouldProceedToEnquiry,
        resetEnquiryFlag,
      }}
    >
      {children}
    </CartDrawerContext.Provider>
  );
};

export const useCartDrawer = () => {
  const context = useContext(CartDrawerContext);
  if (!context) {
    throw new Error('useCartDrawer must be used within a CartDrawerProvider');
  }
  return context;
};
