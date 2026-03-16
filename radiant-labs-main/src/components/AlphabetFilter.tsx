import { cn } from '@/lib/utils';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface AlphabetFilterProps {
  selectedLetter: string;
  onSelectLetter: (letter: string) => void;
  availableLetters?: string[];
}

const AlphabetFilter = ({ selectedLetter, onSelectLetter, availableLetters }: AlphabetFilterProps) => {
  return (
    <div className="flex flex-wrap gap-1 justify-center bg-card rounded-xl p-4 border border-border">
      <button
        onClick={() => onSelectLetter('')}
        className={cn(
          "w-10 h-10 rounded-lg font-medium text-sm transition-all duration-200",
          selectedLetter === ''
            ? "bg-primary text-primary-foreground shadow-md"
            : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
        )}
      >
        All
      </button>
      {ALPHABET.map((letter) => {
        const isAvailable = !availableLetters || availableLetters.includes(letter);
        return (
          <button
            key={letter}
            onClick={() => isAvailable && onSelectLetter(letter)}
            disabled={!isAvailable}
            className={cn(
              "w-8 h-10 rounded-lg font-medium text-sm transition-all duration-200",
              selectedLetter === letter
                ? "bg-primary text-primary-foreground shadow-md"
                : isAvailable
                  ? "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  : "bg-muted/50 text-muted-foreground/30 cursor-not-allowed"
            )}
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
};

export default AlphabetFilter;
