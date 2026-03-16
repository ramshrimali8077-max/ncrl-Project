import { useState, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Filter, X, ChevronLeft, ChevronRight, Eye, Grid, List, FlaskConical, Sparkles, Beaker, Atom, BrainCircuit, Loader2, Wand2, GitCompareArrows
} from 'lucide-react';
import { useAISearch } from '@/hooks/use-ai-search';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AlphabetFilter from '@/components/AlphabetFilter';
import AddToCartButton from '@/components/AddToCartButton';
import MolecularDiagram from '@/components/MolecularDiagram';
import ChatBot from '@/components/ChatBot';
import ProductCompare, { CompareButton } from '@/components/ProductCompare';
import { supabase } from '@/integrations/supabase/client';

// Keep the Product interface compatible with cart/detail pages
export interface DBProduct {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number | null;
  molecular_formula: string | null;
  molecular_structure_image: string | null;
  created_at: string;
  // Mapped fields for compatibility
  cas: string;
  image: string;
  inStock: boolean;
  purity: string;
  molecularWeight: string;
  synonyms: string[];
  storage: string;
}

const ITEMS_PER_PAGE_OPTIONS = [12, 24, 48, 100];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const Inventory = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLetter, setSelectedLetter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(24);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const { isSearching, aiResults, aiQuery, error: aiError, searchWithAI, clearAISearch } = useAISearch();
  const [compareProducts, setCompareProducts] = useState<any[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const toggleCompare = (product: any) => {
    setCompareProducts(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) return prev.filter(p => p.id !== product.id);
      if (prev.length >= 3) { toast.error('You can compare up to 3 products'); return prev; }
      return [...prev, product];
    });
  };
  const isInCompare = (id: string) => compareProducts.some(p => p.id === id);

  // Read search param from URL (from navbar search)
  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch) {
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const { data, error } = await supabase.from('products').select('*').order('name');
      if (data) {
        setDbProducts(data);
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  // Map DB products to format used by UI
  const products: DBProduct[] = useMemo(() => {
    return dbProducts.map(p => ({
      ...p,
      cas: p.cas_number || p.molecular_formula || '',
      image: p.molecular_structure_image || '',
      inStock: true,
      purity: '> 98%',
      molecularWeight: '',
      molecularFormula: p.molecular_formula || '',
      synonyms: [],
      storage: 'Store at 2-8°C',
    }));
  }, [dbProducts]);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category).filter(Boolean));
    return ['All', ...Array.from(cats)] as string[];
  }, [products]);

  const availableLetters = useMemo(() => {
    const letters = new Set(products.map(p => p.name.charAt(0).toUpperCase()));
    return Array.from(letters);
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (aiResults !== null) return aiResults;

    return products.filter((product) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(q) ||
        (product.cas && product.cas.toLowerCase().includes(q)) ||
        (product.description && product.description.toLowerCase().includes(q));
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesLetter = !selectedLetter || product.name.charAt(0).toUpperCase() === selectedLetter;
      return matchesSearch && matchesCategory && matchesLetter;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [searchQuery, selectedCategory, selectedLetter, aiResults, products]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const hasActiveFilters = searchQuery || selectedCategory !== 'All' || selectedLetter !== '' || aiResults !== null;

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLetter('');
    setCurrentPage(1);
    clearAISearch();
    setAiInput('');
  };

  const handleAISearch = async () => {
    if (!aiInput.trim()) return;
    await searchWithAI(aiInput);
    if (aiError) toast.error(aiError);
    setCurrentPage(1);
  };

  const handleLetterChange = (letter: string) => {
    setSelectedLetter(letter);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDetails = (product: any) => {
    navigate(`/products/${product.id}`);
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showPages = 5;
    if (totalPages <= showPages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...'); pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1); pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1); pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...'); pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <>
      <Helmet>
        <title>Product Inventory | NCRL - Narayan Chem Research & Laboratory</title>
        <meta name="description" content="Browse our complete inventory of pharmaceutical impurity standards, metabolites, isomers, and reference standards." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="pt-20 pb-16">
          {/* Premium Hero Header */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--primary) / 0.15) 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
            <motion.div className="absolute top-20 right-[10%] w-64 h-64 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 blur-3xl" animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity }} />
            <motion.div className="absolute bottom-0 left-[5%] w-48 h-48 rounded-full bg-gradient-to-tr from-accent/10 to-primary/10 blur-3xl" animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }} transition={{ duration: 6, repeat: Infinity }} />

            <div className="container mx-auto px-4 py-12 relative z-10">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6 group">
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Home
                </Link>
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <motion.div className="p-4 bg-gradient-to-br from-primary to-primary/80 rounded-2xl shadow-lg shadow-primary/25" whileHover={{ scale: 1.05, rotate: 5 }} transition={{ type: "spring", stiffness: 300 }}>
                    <FlaskConical className="w-10 h-10 text-primary-foreground" />
                  </motion.div>
                  <div className="flex-1">
                    <h1 className="text-4xl md:text-5xl font-bold font-display mb-2">
                      <span className="text-gradient">Product Catalog</span>
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl">
                      Explore our comprehensive collection of <span className="text-primary font-semibold">{products.length}</span> pharmaceutical reference standards, impurities & compounds
                    </p>
                  </div>
                  <div className="flex gap-4 md:gap-6">
                    <div className="text-center p-4 rounded-xl bg-card/50 backdrop-blur border border-border/50">
                      <div className="flex items-center justify-center gap-2 text-primary mb-1">
                        <Beaker className="w-4 h-4" />
                        <span className="text-2xl font-bold">{products.length}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Products</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-card/50 backdrop-blur border border-border/50">
                      <div className="flex items-center justify-center gap-2 text-accent mb-1">
                        <Atom className="w-4 h-4" />
                        <span className="text-2xl font-bold">{categories.length - 1}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Categories</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="container mx-auto px-4">
            <motion.div className="my-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <AlphabetFilter selectedLetter={selectedLetter} onSelectLetter={handleLetterChange} availableLetters={availableLetters} />
            </motion.div>

            {/* Filters */}
            <motion.div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-border/50 shadow-lg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1 group">
                  <BrainCircuit className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/70 group-focus-within:text-primary transition-colors" />
                  <Input type="text" placeholder="Try AI: &quot;show me beta-blockers&quot;..." value={aiInput} onChange={(e) => setAiInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleAISearch(); }} className="pl-12 pr-24 h-12 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20 focus:border-primary focus:ring-primary/20 text-base rounded-xl" />
                  <Button size="sm" onClick={handleAISearch} disabled={isSearching || !aiInput.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg gap-1.5">
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    {isSearching ? 'Searching...' : 'AI Search'}
                  </Button>
                </div>
              </div>

              <AnimatePresence>
                {aiResults !== null && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-3 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/20">
                    <BrainCircuit className="w-4 h-4 text-primary shrink-0" />
                    <p className="text-sm text-foreground flex-1">AI found <span className="font-bold text-primary">{aiResults.length}</span> products for: "<span className="italic">{aiQuery}</span>"</p>
                    <Button variant="ghost" size="sm" onClick={() => { clearAISearch(); setAiInput(''); }} className="text-muted-foreground hover:text-destructive h-7 px-2"><X className="w-3.5 h-3.5 mr-1" />Clear</Button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-4 flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input type="text" placeholder="Search by name, formula, or description..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} className="pl-12 h-12 bg-background/50 border-border/50 focus:border-primary focus:ring-primary/20 text-base rounded-xl" />
                </div>
                <Select value={selectedCategory} onValueChange={(value) => { setSelectedCategory(value); setCurrentPage(1); }}>
                  <SelectTrigger className="w-full lg:w-52 h-12 bg-background/50 border-border/50 rounded-xl">
                    <Filter className="w-4 h-4 mr-2 text-muted-foreground" /><SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (<SelectItem key={category} value={category}>{category}</SelectItem>))}
                  </SelectContent>
                </Select>
                <AnimatePresence>
                  {hasActiveFilters && (
                    <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={clearFilters} className="px-6 h-12 rounded-xl font-medium text-destructive hover:bg-destructive/10 transition-all duration-300 flex items-center gap-2 border border-destructive/20">
                      <X className="w-4 h-4" /> Clear All
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-6 pt-6 border-t border-border/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  Showing <span className="text-foreground font-semibold">{Math.min(startIndex + 1, filteredProducts.length)}-{Math.min(startIndex + itemsPerPage, filteredProducts.length)}</span> of <span className="text-foreground font-semibold">{filteredProducts.length}</span> products
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Show:</span>
                    <Select value={itemsPerPage.toString()} onValueChange={(value) => { setItemsPerPage(parseInt(value)); setCurrentPage(1); }}>
                      <SelectTrigger className="w-20 h-9 bg-background/50 border-border/50 rounded-lg"><SelectValue /></SelectTrigger>
                      <SelectContent>{ITEMS_PER_PAGE_OPTIONS.map((num) => (<SelectItem key={num} value={num.toString()}>{num}</SelectItem>))}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex bg-background/50 border border-border/50 rounded-lg p-1">
                    <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`} aria-label="Grid view"><Grid className="w-4 h-4" /></button>
                    <button onClick={() => setViewMode('table')} className={`p-2 rounded-md transition-all ${viewMode === 'table' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`} aria-label="Table view"><List className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Loading State */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Loading products...</span>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {paginatedProducts.length > 0 ? (
                  <>
                    {viewMode === 'grid' ? (
                      <motion.div key="grid" variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {paginatedProducts.map((product) => (
                          <motion.article key={product.id} variants={itemVariants} whileHover={{ y: -8, transition: { duration: 0.3 } }} className="group bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-500 cursor-pointer" onClick={() => handleViewDetails(product)}>
                            <div className="relative h-48 bg-gradient-to-br from-muted/50 to-muted overflow-hidden">
                              <MolecularDiagram cas={product.cas || product.molecular_formula || ''} name={product.name} size="lg" className="w-full h-full transition-transform duration-700 group-hover:scale-110" />
                              <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                                {product.category && <Badge className="bg-secondary/90 backdrop-blur-sm text-secondary-foreground border-0 shadow-sm">{product.category}</Badge>}
                              </div>
                            </div>
                            <div className="p-5">
                              {product.molecular_formula && <p className="text-xs text-muted-foreground mb-2 font-mono tracking-wide">Formula: {product.molecular_formula}</p>}
                              <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2 font-display">{product.name}</h3>
                              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{product.description || 'High quality reference standard.'}</p>
                              {product.show_price !== false && product.price && (
                                <div className="flex items-center gap-2 mb-4">
                                  <span className="text-sm font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">₹{product.price}</span>
                                </div>
                              )}
                              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                <Button variant="outline" size="sm" className="flex-1 rounded-xl hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all" onClick={() => handleViewDetails(product)}>
                                  <Eye className="w-4 h-4 mr-2" /> Details
                                </Button>
                                <Button variant={isInCompare(product.id) ? 'default' : 'outline'} size="sm" className="rounded-xl" onClick={() => toggleCompare(product)} title="Compare">
                                  <GitCompareArrows className="w-4 h-4" />
                                </Button>
                                <AddToCartButton product={product} size="sm" />
                              </div>
                            </div>
                          </motion.article>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 overflow-hidden shadow-lg">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                              <TableHead className="font-semibold">Product Name</TableHead>
                              <TableHead className="font-semibold">Formula</TableHead>
                              <TableHead className="font-semibold">Category</TableHead>
                              <TableHead className="font-semibold">Price</TableHead>
                              <TableHead className="text-right font-semibold">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedProducts.map((product, index) => (
                              <motion.tr key={product.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03 }} className="cursor-pointer hover:bg-primary/5 transition-colors group border-b border-border/50" onClick={() => handleViewDetails(product)}>
                                <TableCell className="font-medium text-primary group-hover:text-primary/80">{product.name}</TableCell>
                                <TableCell className="font-mono text-sm text-muted-foreground">{product.molecular_formula || '—'}</TableCell>
                                <TableCell>{product.category ? <Badge variant="secondary" className="font-normal">{product.category}</Badge> : '—'}</TableCell>
                                <TableCell>{product.show_price !== false && product.price ? <span className="font-semibold text-primary">₹{product.price}</span> : 'Ask'}</TableCell>
                                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                  <div className="flex justify-end gap-2">
                                    <Button variant="ghost" size="sm" className="rounded-lg hover:bg-primary/10 hover:text-primary" onClick={() => handleViewDetails(product)}><Eye className="w-4 h-4" /></Button>
                                    <AddToCartButton product={product} variant="icon" />
                                  </div>
                                </TableCell>
                              </motion.tr>
                            ))}
                          </TableBody>
                        </Table>
                      </motion.div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <motion.div className="flex justify-center items-center gap-2 mt-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                        <Button variant="outline" size="sm" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="rounded-xl">
                          <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                        </Button>
                        <div className="flex items-center gap-1 mx-2">
                          {getPageNumbers().map((page, index) => (
                            typeof page === 'number' ? (
                              <motion.button key={index} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handlePageChange(page)} className={`w-10 h-10 rounded-xl font-medium transition-all ${currentPage === page ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'bg-card hover:bg-muted text-foreground border border-border/50'}`}>{page}</motion.button>
                            ) : (<span key={index} className="px-2 text-muted-foreground">{page}</span>)
                          ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="rounded-xl">
                          Next <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </motion.div>
                    )}
                  </>
                ) : (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 bg-card/50 backdrop-blur-sm rounded-2xl border border-border/50">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                      <FlaskConical className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
                    <p className="text-muted-foreground mb-6">Try adjusting your search or filter criteria</p>
                    <Button onClick={clearFilters} variant="outline" className="rounded-xl"><X className="w-4 h-4 mr-2" /> Clear all filters</Button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </main>

        <Footer />
        <ChatBot />
        <CompareButton count={compareProducts.length} onClick={() => setShowCompare(true)} />
        {showCompare && (
          <ProductCompare
            products={compareProducts}
            onRemove={(id) => setCompareProducts(prev => prev.filter(p => p.id !== id))}
            onClose={() => setShowCompare(false)}
          />
        )}
      </div>
    </>
  );
};

export default Inventory;
