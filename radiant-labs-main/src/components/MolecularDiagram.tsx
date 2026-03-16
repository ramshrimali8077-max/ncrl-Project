import { useState, useEffect } from 'react';
import { FlaskConical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MolecularDiagramProps {
  cas: string;
  name: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// PubChem API to fetch 2D molecular structure images
const getPubChemImageUrl = (cas: string): string => {
  // PubChem compound image API using CAS number
  return `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(cas)}/PNG?image_size=300x300`;
};

// Fallback: ChemSpider-style placeholder with molecular structure SVG
const generatePlaceholderSvg = (formula: string): string => {
  // Create a simple hexagonal structure SVG as fallback
  return `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">
      <style>
        .bond { stroke: #374151; stroke-width: 2; }
        .atom { fill: #374151; font-family: Arial, sans-serif; font-size: 14px; }
        .label { fill: #6B7280; font-family: Arial, sans-serif; font-size: 10px; }
      </style>
      <!-- Hexagonal ring (benzene-like) -->
      <polygon points="100,30 150,55 150,105 100,130 50,105 50,55" class="bond" fill="none"/>
      <!-- Circle inside for aromatic -->
      <circle cx="100" cy="80" r="25" stroke="#374151" stroke-width="1.5" fill="none" stroke-dasharray="4,2"/>
      <!-- Side chains -->
      <line x1="150" y1="55" x2="180" y2="40" class="bond"/>
      <line x1="150" y1="105" x2="180" y2="120" class="bond"/>
      <line x1="50" y1="55" x2="20" y2="40" class="bond"/>
      <line x1="50" y1="105" x2="20" y2="120" class="bond"/>
      <!-- Atoms -->
      <text x="180" y="38" class="atom">O</text>
      <text x="180" y="128" class="atom">N</text>
      <text x="5" y="38" class="atom">C</text>
      <text x="5" y="128" class="atom">H</text>
      <!-- Formula label -->
      <text x="100" y="170" text-anchor="middle" class="label">${formula || 'Structure'}</text>
    </svg>
  `)}`;
};

const MolecularDiagram = ({ cas, name, className, size = 'md' }: MolecularDiagramProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-full h-48',
  };

  useEffect(() => {
    // Try PubChem API first
    const pubchemUrl = getPubChemImageUrl(cas);
    setImageUrl(pubchemUrl);
    setIsLoading(true);
    setHasError(false);
  }, [cas]);

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
    // Use placeholder SVG as fallback
    setImageUrl(generatePlaceholderSvg(name.slice(0, 20)));
  };

  return (
    <div
      className={cn(
        'relative flex items-center justify-center bg-gradient-to-br from-muted/50 to-muted rounded-lg overflow-hidden',
        sizeClasses[size],
        className
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50 animate-pulse">
          <FlaskConical className="w-8 h-8 text-muted-foreground/50" />
        </div>
      )}
      
      {imageUrl && (
        <img
          src={imageUrl}
          alt={`Molecular structure of ${name}`}
          className={cn(
            'object-contain p-2 transition-opacity duration-300',
            isLoading ? 'opacity-0' : 'opacity-100',
            hasError ? 'filter grayscale' : ''
          )}
          onLoad={handleImageLoad}
          onError={handleImageError}
          loading="lazy"
        />
      )}
      
      {hasError && !isLoading && (
        <div className="absolute bottom-1 right-1">
          <span className="text-[8px] text-muted-foreground/60 bg-background/80 px-1 rounded">
            Placeholder
          </span>
        </div>
      )}
    </div>
  );
};

export default MolecularDiagram;
