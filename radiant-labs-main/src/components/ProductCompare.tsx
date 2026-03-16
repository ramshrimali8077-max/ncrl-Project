import { useState } from 'react';
import { X, GitCompareArrows, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import MolecularDiagram from './MolecularDiagram';

interface Product {
  id: string;
  name: string;
  category?: string;
  molecular_formula?: string;
  molecular_weight?: string;
  purity?: string;
  cas_number?: string;
  price?: number;
  show_price?: boolean;
  in_stock?: boolean;
  description?: string;
  storage_conditions?: string;
}

interface ProductCompareProps {
  products: Product[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

const CompareField = ({ label, values }: { label: string; values: (string | undefined)[] }) => (
  <TableRow>
    <TableCell className="font-medium text-muted-foreground bg-muted/30 w-40">{label}</TableCell>
    {values.map((v, i) => (
      <TableCell key={i} className="text-center">{v || '—'}</TableCell>
    ))}
  </TableRow>
);

const ProductCompare = ({ products, onRemove, onClose }: ProductCompareProps) => {
  if (products.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t-2 border-primary shadow-2xl animate-in slide-in-from-bottom-full">
      <div className="container mx-auto px-4 py-4 max-h-[80vh] overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">Compare Products ({products.length}/3)</h3>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}><X className="w-4 h-4 mr-1" /> Close</Button>
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-40">Property</TableHead>
                {products.map(p => (
                  <TableHead key={p.id} className="text-center min-w-[200px]">
                    <div className="flex flex-col items-center gap-2">
                      <MolecularDiagram cas={p.cas_number || p.molecular_formula || ''} name={p.name} size="sm" className="w-16 h-16" />
                      <span className="text-sm font-semibold">{p.name}</span>
                      <Button variant="ghost" size="sm" className="h-6 text-xs text-destructive" onClick={() => onRemove(p.id)}>
                        <Minus className="w-3 h-3 mr-1" /> Remove
                      </Button>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <CompareField label="Category" values={products.map(p => p.category)} />
              <CompareField label="CAS Number" values={products.map(p => p.cas_number)} />
              <CompareField label="Molecular Formula" values={products.map(p => p.molecular_formula)} />
              <CompareField label="Molecular Weight" values={products.map(p => p.molecular_weight)} />
              <CompareField label="Purity" values={products.map(p => p.purity)} />
              <CompareField label="Price" values={products.map(p => p.show_price !== false && p.price ? `₹${p.price}` : 'Ask for Price')} />
              <CompareField label="Stock" values={products.map(p => p.in_stock !== false ? '✅ In Stock' : '❌ Out of Stock')} />
              <CompareField label="Storage" values={products.map(p => p.storage_conditions)} />
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

// Floating compare button for inventory page
export const CompareButton = ({ count, onClick }: { count: number; onClick: () => void }) => {
  if (count === 0) return null;
  return (
    <Button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 rounded-full shadow-xl px-5 py-3 h-auto gap-2"
      variant="default"
    >
      <GitCompareArrows className="w-5 h-5" />
      Compare ({count})
    </Button>
  );
};

export default ProductCompare;
