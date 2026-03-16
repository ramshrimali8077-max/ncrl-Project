import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, FlaskConical, LogIn, LayoutDashboard, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CartDrawer from '@/components/CartDrawer';
import { useCartDrawer } from '@/contexts/CartDrawerContext';
import { useAuth } from '@/hooks/use-auth';
import ncrlLogo from '@/assets/ncrl-logo.png';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';
  const { openEnquiry } = useCartDrawer();
  const { user, isAdmin, signOut } = useAuth();
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home', isAnchor: true },
    { name: 'About Us', href: '/about', isAnchor: false },
    { name: 'Products', href: '/inventory', isAnchor: false },
    { name: 'Services', href: '#services', isAnchor: true },
    { name: 'Contact', href: '#contact', isAnchor: true },
  ];

  const renderNavLink = (link: { name: string; href: string; isAnchor: boolean }) => {
    if (link.isAnchor) {
      // For anchor links, go to home page if not already there
      const href = isHomePage ? link.href : `/${link.href}`;
      return (
        <a
          key={link.name}
          href={href}
          className="nav-link"
        >
          {link.name}
        </a>
      );
    }
    
    // For route links
    return (
      <Link
        key={link.name}
        to={link.href}
        className="nav-link flex items-center gap-1.5"
      >
        {link.name === 'Products' && <FlaskConical className="w-4 h-4" />}
        {link.name}
      </Link>
    );
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'glass-nav' : 'bg-card/95 backdrop-blur-sm border-b border-border/30'
      }`}
    >
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={ncrlLogo} alt="NCRL - Narayan Chem Research & Laboratory" className="h-12 w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex space-x-8 font-medium text-sm">
          {navLinks.map(renderNavLink)}
        </nav>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="hidden md:flex relative">
            <input
              type="text"
              placeholder="Search CAS No / Product..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchValue.trim()) {
                  navigate(`/inventory?search=${encodeURIComponent(searchValue.trim())}`);
                  setSearchValue('');
                }
              }}
              className="pl-4 pr-10 py-2 border border-border rounded-full text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-48 transition-all duration-300 focus:w-64 bg-background"
            />
            <button
              className="absolute right-3 top-2.5 text-muted-foreground hover:text-primary transition-colors"
              onClick={() => {
                if (searchValue.trim()) {
                  navigate(`/inventory?search=${encodeURIComponent(searchValue.trim())}`);
                  setSearchValue('');
                }
              }}
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          {/* Cart Drawer */}
          <CartDrawer />

          {/* Auth Buttons */}
          {user ? (
            <>
              {isAdmin && (
                <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-1.5" asChild>
                  <Link to="/admin-dashboard"><LayoutDashboard className="w-4 h-4" /> Dashboard</Link>
                </Button>
              )}
              <Button variant="ghost" size="icon" className="hidden sm:flex" onClick={signOut} title="Sign out">
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-1.5" asChild>
                <Link to="/login"><LogIn className="w-4 h-4" /> Login</Link>
              </Button>
              <Button variant="outline" size="sm" className="hidden sm:flex" asChild>
                <Link to="/signup">Sign Up</Link>
              </Button>
            </>
          )}

          {/* CTA Button */}
          <Button variant="hero" size="default" className="hidden sm:flex" asChild>
            <Link to="/cart">Get Quote</Link>
          </Button>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden absolute top-full left-0 right-0 bg-card border-t border-border transition-all duration-300 overflow-hidden ${
          isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        {navLinks.map((link) => 
          link.isAnchor ? (
            <a
              key={link.name}
              href={isHomePage ? link.href : `/${link.href}`}
              className="block px-6 py-3 text-foreground hover:bg-muted border-b border-border/50 transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name}
            </a>
          ) : (
            <Link
              key={link.name}
              to={link.href}
              className="flex items-center gap-2 px-6 py-3 text-foreground hover:bg-muted border-b border-border/50 transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name === 'Products' && <FlaskConical className="w-4 h-4" />}
              {link.name}
            </Link>
          )
        )}
        {/* Auth links in mobile */}
        {user && (
          <>
            {isAdmin && (
              <Link
                to="/admin-dashboard"
                className="flex items-center gap-2 px-6 py-3 text-foreground hover:bg-muted border-b border-border/50 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
            )}
            <button
              className="flex items-center gap-2 px-6 py-3 text-foreground hover:bg-muted border-b border-border/50 transition-colors w-full text-left"
              onClick={() => { signOut(); setIsMobileMenuOpen(false); }}
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </>
        )}
        <div className="p-4">
          <Button variant="hero" className="w-full" asChild onClick={() => setIsMobileMenuOpen(false)}>
            <Link to="/cart">Request Quote</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
