import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, FlaskConical, Package, Thermometer, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AddToCartButton from '@/components/AddToCartButton';
import MolecularDiagram from '@/components/MolecularDiagram';
import ProductReviews from '@/components/ProductReviews';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      const { data } = await supabase.from('products').select('*').eq('id', id).single();
      if (data) {
        setProduct(data);
        if (data.category) {
          const { data: related } = await supabase
            .from('products')
            .select('*')
            .eq('category', data.category)
            .neq('id', data.id)
            .limit(4);
          if (related) setRelatedProducts(related);
        }
      }
      setLoading(false);
    };
    if (id) fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Loading product...</span>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-20">
          <div className="text-center">
            <h1 className="text-2xl font-display font-bold text-foreground mb-4">Product Not Found</h1>
            <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => navigate('/inventory')}><ArrowLeft className="w-4 h-4 mr-2" /> Back to Catalog</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const synonyms: string[] = Array.isArray(product.synonyms) ? product.synonyms : [];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{product.name} | NCRL Product Catalog</title>
        <meta name="description" content={`${product.name} - ${product.molecular_formula || ''}. ${product.description || ''} Available from NCRL.`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            "name": product.name,
            "description": product.description,
            "sku": product.cas_number || product.molecular_formula || product.id,
            "brand": { "@type": "Brand", "name": "NCRL" },
            "manufacturer": { "@type": "Organization", "name": "Narayan Chem Research & Laboratory", "url": "https://ncrl.in" },
            "category": product.category,
            "url": `https://ncrl.in/products/${product.id}`
          })}
        </script>
      </Helmet>

      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-8 lg:pb-12">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/inventory')}>
            <Package className="w-4 h-4 mr-2" /> Catalog
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column - Structure & Storage */}
          <div className="lg:col-span-1">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-muted/50 to-muted p-4">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                    <FlaskConical className="w-4 h-4" /> Molecular Structure
                  </h3>
                  <MolecularDiagram cas={product.cas_number || product.molecular_formula || ''} name={product.name} size="lg" className="aspect-square bg-white rounded-lg border border-border" />
                </div>
                <div className="p-4 border-t border-border">
                  <p className="text-xs text-muted-foreground text-center">Chemical structure diagram for {product.name}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="mt-4">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Thermometer className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-1">Storage Conditions</h4>
                    <p className="text-sm text-muted-foreground">{product.storage_conditions || 'Store at room temperature'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column - Product info */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">{product.name}</h1>
                {product.in_stock !== false ? (
                  <Badge variant="outline" className="border-green-500 text-green-600 bg-green-50 flex items-center gap-1.5 px-3 py-1">
                    <CheckCircle className="w-3.5 h-3.5" /> In Stock
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-red-400 text-red-500 bg-red-50 flex items-center gap-1.5 px-3 py-1">
                    <XCircle className="w-3.5 h-3.5" /> Out of Stock
                  </Badge>
                )}
              </div>
              {product.category && <Badge variant="outline" className="mb-4">{product.category}</Badge>}
              <p className="text-muted-foreground">{product.description || 'High quality reference standard.'}</p>
            </div>

            <Card className="mb-6">
              <CardContent className="p-0">
                <div className="p-4 border-b border-border bg-muted/30">
                  <h3 className="font-semibold text-foreground">Product Information</h3>
                </div>
                <Table>
                  <TableBody>
                    {product.cas_number && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground w-1/3">CAS Number</TableCell>
                        <TableCell className="font-semibold text-primary">{product.cas_number}</TableCell>
                      </TableRow>
                    )}
                    {product.molecular_formula && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Molecular Formula</TableCell>
                        <TableCell className="font-mono">{product.molecular_formula}</TableCell>
                      </TableRow>
                    )}
                    {product.molecular_weight && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Molecular Weight</TableCell>
                        <TableCell>{product.molecular_weight}</TableCell>
                      </TableRow>
                    )}
                    {product.purity && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Purity</TableCell>
                        <TableCell className="text-primary font-medium">{product.purity}</TableCell>
                      </TableRow>
                    )}
                    {product.category && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Category</TableCell>
                        <TableCell>{product.category}</TableCell>
                      </TableRow>
                    )}
                    {synonyms.length > 0 && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Synonyms</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1.5">
                            {synonyms.map((s, i) => (
                              <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                    {product.show_price !== false && product.price && (
                      <TableRow>
                        <TableCell className="font-medium text-muted-foreground">Price</TableCell>
                        <TableCell className="text-primary font-semibold">₹{product.price}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="mb-6 border-primary/20 bg-primary/5">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Interested in this product?</h3>
                    <p className="text-sm text-muted-foreground">Add to cart for bulk enquiry or contact us for custom requirements.</p>
                  </div>
                  <AddToCartButton product={product} variant="full" size="lg" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Product Reviews */}
          <ProductReviews productId={product.id} />
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl lg:text-2xl font-bold text-foreground flex items-center gap-2">
                <Package className="w-6 h-6 text-primary" /> Related Products
              </h2>
              <Link to="/inventory" className="text-sm text-primary hover:underline font-medium">View All Products →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedProducts.map((rp) => (
                <Link key={rp.id} to={`/products/${rp.id}`} className="group">
                  <Card className="h-full transition-all duration-300 hover:shadow-lg hover:border-primary/30 cursor-pointer">
                    <CardContent className="p-4">
                      <MolecularDiagram cas={rp.cas_number || rp.molecular_formula || ''} name={rp.name} size="md" className="aspect-video mb-3" />
                      <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">{rp.name}</h3>
                      {rp.molecular_formula && <p className="text-xs text-muted-foreground font-mono mb-2">Formula: {rp.molecular_formula}</p>}
                      {rp.category && <Badge variant="outline" className="text-xs">{rp.category}</Badge>}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
