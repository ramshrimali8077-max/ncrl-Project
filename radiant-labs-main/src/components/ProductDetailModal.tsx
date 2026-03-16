import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { FlaskConical, Package, Thermometer, FileText, Download, FileCheck, Shield, BookOpen } from 'lucide-react';
import { Product } from '@/data/products';
import { toast } from 'sonner';
import MolecularDiagram from './MolecularDiagram';

interface ProductDetailModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRequestQuote: (productName: string) => void;
}

const ProductDetailModal = ({ product, open, onOpenChange, onRequestQuote }: ProductDetailModalProps) => {
  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{product.name}</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Product Molecular Diagram */}
          <div className="relative">
            <MolecularDiagram
              cas={product.cas}
              name={product.name}
              size="lg"
              className="w-full h-48 rounded-lg"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              {product.inStock ? (
                <Badge className="bg-green-500/90 text-white">In Stock</Badge>
              ) : (
                <Badge variant="secondary">Out of Stock</Badge>
              )}
            </div>
            <Badge className="absolute bottom-2 left-2">{product.category}</Badge>
          </div>

          {/* Quick Info */}
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">CAS Number</p>
              <p className="font-mono font-semibold text-foreground">{product.cas}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Purity</p>
              <p className="font-semibold text-primary">{product.purity}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Molecular Weight</p>
              <p className="font-semibold text-foreground">{product.molecularWeight}</p>
            </div>
          </div>
        </div>

        {/* Detailed Information */}
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <FlaskConical className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Molecular Formula</p>
                <p className="text-sm text-muted-foreground">{product.molecularFormula}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <Thermometer className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Storage Conditions</p>
                <p className="text-sm text-muted-foreground">{product.storage}</p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <FileText className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Description</p>
              <p className="text-sm text-muted-foreground">{product.description}</p>
            </div>
          </div>

          {product.synonyms.length > 0 && (
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <Package className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Synonyms</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {product.synonyms.map((synonym, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {synonym}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Document Downloads */}
        <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            Available Documents
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start gap-2"
              onClick={() => toast.info('COA document will be available for download soon')}
            >
              <FileCheck className="w-4 h-4 text-green-600" />
              <span>COA</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start gap-2"
              onClick={() => toast.info('MSDS document will be available for download soon')}
            >
              <Shield className="w-4 h-4 text-blue-600" />
              <span>MSDS</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start gap-2"
              onClick={() => toast.info('Datasheet will be available for download soon')}
            >
              <BookOpen className="w-4 h-4 text-orange-600" />
              <span>Datasheet</span>
            </Button>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-3">
          <Button 
            className="flex-1"
            onClick={() => {
              onRequestQuote(product.name);
              onOpenChange(false);
            }}
          >
            Request Quote
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailModal;
