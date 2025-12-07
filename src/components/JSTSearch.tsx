import { useState, useRef, useEffect } from 'react';
import { Search, Check } from 'lucide-react';
import { searchJST, JSTUnit } from '../data/jst';

interface Props {
  value: JSTUnit | null;
  onChange: (unit: JSTUnit) => void;
  placeholder?: string;
}

export function JSTSearch({ value, onChange, placeholder = 'Wyszukaj gminę lub miasto...' }: Props) {
  const [query, setQuery] = useState(value?.name || '');
  const [results, setResults] = useState<JSTUnit[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    
    if (searchQuery.length >= 2) {
      const searchResults = searchJST(searchQuery);
      setResults(searchResults);
      setIsOpen(true);
      setHighlightedIndex(-1);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  };

  const handleSelect = (unit: JSTUnit) => {
    setQuery(unit.name);
    onChange(unit);
    setIsOpen(false);
    setResults([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < results.length) {
          handleSelect(results[highlightedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-govMuted pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-10 pr-3 py-2 border border-govBorder rounded bg-white text-govText text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-gov-primary focus:border-transparent"
          aria-label="Wyszukaj jednostkę JST"
          aria-autocomplete="list"
          aria-controls="jst-results"
          aria-expanded={isOpen}
        />
        {value && (
          <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-600 pointer-events-none" />
        )}
      </div>

      {/* Dropdown z wynikami */}
      {isOpen && results.length > 0 && (
        <div
          id="jst-results"
          role="listbox"
          className="absolute z-50 w-full mt-1 bg-white border border-govBorder rounded shadow-lg max-h-60 overflow-y-auto"
        >
          {results.map((unit, index) => (
            <button
              key={unit.id}
              type="button"
              role="option"
              aria-selected={highlightedIndex === index}
              onClick={() => handleSelect(unit)}
              onMouseEnter={() => setHighlightedIndex(index)}
              className={`w-full px-4 py-2.5 text-left hover:bg-blue-50 transition-colors border-b border-govBorder last:border-b-0 focus:outline-none focus:bg-blue-50 ${
                highlightedIndex === index ? 'bg-blue-50' : ''
              }`}
            >
              <div className="font-medium text-govText text-sm">{unit.name}</div>
              <div className="text-xs text-govMuted mt-0.5">
                {unit.county} • woj. {unit.voivodeship}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Brak wyników */}
      {isOpen && query.length >= 2 && results.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-govBorder rounded shadow-lg p-4">
          <p className="text-sm text-govMuted text-center">Nie znaleziono jednostki spełniającej kryteria</p>
        </div>
      )}
    </div>
  );
}
