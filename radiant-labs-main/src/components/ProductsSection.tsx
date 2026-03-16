import { useEffect, useRef, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Filter, X, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import MolecularDiagram from './MolecularDiagram';
import AddToCartButton from './AddToCartButton';
import { supabase } from '@/integrations/supabase/client';

const categories = ['All', 'Impurities', 'Metabolites', 'Isomers', 'Reference Standards'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const ProductsSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('products').select('*').order('created_at', { ascending: false }).limit(6).then(({ data }) => {
      if (data) setProducts(data.map(p => ({
        ...p,
        cas: p.cas_number || p.molecular_formula || '',
        inStock: p.in_stock,
      })));
    });
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.molecular_formula?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, products]);

  const hasActiveFilters = searchQuery || selectedCategory !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const handleViewDetails = (product: any) => {
    navigate(`/products/${product.id}`);
  };

  return (
    <section id="products" className="py-20 bg-primary-light" ref={sectionRef}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2 font-display">Featured Products</h2>
            <p className="text-muted-foreground">Browse our latest impurity standards and compounds.</p>
          </div>
          <Link to="/inventory" className="text-primary font-semibold hover:text-accent transition-colors flex items-center gap-2 group">
            View All Inventory
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-4 mb-8 border border-border/50 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input type="text" placeholder="Search by product name or formula..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-background/50 rounded-xl" />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48 bg-background/50 rounded-xl">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="px-4 py-2 rounded-xl font-medium text-destructive hover:bg-destructive/10 transition-all duration-300 flex items-center gap-2 border border-destructive/20">
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </div>
          <div className="mt-3 text-sm text-muted-foreground">Showing {filteredProducts.length} of {products.length} products</div>
        </div>

        {filteredProducts.length > 0 ? (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <motion.article
                key={product.id}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="group bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-500 cursor-pointer"
                onClick={() => handleViewDetails(product)}
              >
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
                    <AddToCartButton product={product} size="sm" />
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-16">
            <Search className="w-12 h-12 mx-auto opacity-50 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your search or filter criteria</p>
            <button onClick={clearFilters} className="text-primary font-semibold hover:text-accent transition-colors">Clear all filters</button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
