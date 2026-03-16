import { cn } from '@/lib/utils';

interface MolecularFormulaProps {
  formula: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const MolecularFormula = ({ formula, className, size = 'md' }: MolecularFormulaProps) => {
  // Parse the molecular formula to render subscripts properly
  const renderFormula = (formulaStr: string) => {
    const parts: React.ReactNode[] = [];
    let i = 0;
    
    while (i < formulaStr.length) {
      const char = formulaStr[i];
      
      // Check for element symbol (uppercase letter optionally followed by lowercase)
      if (/[A-Z]/.test(char)) {
        let element = char;
        if (i + 1 < formulaStr.length && /[a-z]/.test(formulaStr[i + 1])) {
          element += formulaStr[i + 1];
          i++;
        }
        
        // Check for following numbers (subscript)
        let subscript = '';
        while (i + 1 < formulaStr.length && /[0-9]/.test(formulaStr[i + 1])) {
          subscript += formulaStr[i + 1];
          i++;
        }
        
        parts.push(
          <span key={i} className="inline-flex items-baseline">
            <span>{element}</span>
            {subscript && <sub className="text-[0.7em]">{subscript}</sub>}
          </span>
        );
      } else if (/[0-9]/.test(char)) {
        // Standalone number (subscript)
        let num = char;
        while (i + 1 < formulaStr.length && /[0-9]/.test(formulaStr[i + 1])) {
          num += formulaStr[i + 1];
          i++;
        }
        parts.push(<sub key={i} className="text-[0.7em]">{num}</sub>);
      } else if (char === '·' || char === '•') {
        // Hydrate dot
        parts.push(<span key={i} className="mx-0.5">·</span>);
      } else if (char === '(' || char === ')') {
        parts.push(<span key={i}>{char}</span>);
      } else {
        parts.push(<span key={i}>{char}</span>);
      }
      
      i++;
    }
    
    return parts;
  };

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <span className={cn('font-mono font-medium', sizeClasses[size], className)}>
      {renderFormula(formula)}
    </span>
  );
};

export default MolecularFormula;
