import { useState, useEffect, useRef } from 'react';
import { MapPin, Search, Lightbulb, Loader2 } from 'lucide-react';

interface Location {
  lat: number;
  lng: number;
  address?: string;
}

interface Props {
  value: Location | null;
  onChange: (location: Location) => void;
}

interface SearchResult {
  lat: string;
  lon: string;
  display_name: string;
}

export function LocationPicker({ value, onChange }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Try to get user's current location
    if (!value && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onChange({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            address: 'Twoja lokalizacja',
          });
        },
        (error) => {
          console.error('Geolocation error:', error.message || 'Permission denied or unavailable');
          // Default to Warsaw if geolocation fails
          onChange({
            lat: 52.2297,
            lng: 21.0122,
            address: 'Warszawa, Polska (domyślna)',
          });
        },
        {
          timeout: 10000,
          maximumAge: 60000,
          enableHighAccuracy: false,
        }
      );
    } else if (!value) {
      // No geolocation support, use default location
      console.log('Geolocation not supported, using default location');
      onChange({
        lat: 52.2297,
        lng: 21.0122,
        address: 'Warszawa, Polska (domyślna)',
      });
    }
  }, []);

  // Autocomplete search with debounce
  const searchLocations = async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=pl&limit=5`
      );
      
      const data = await response.json();
      setSearchResults(data || []);
      setShowResults(data && data.length > 0);
    } catch (error) {
      console.error('Geocoding error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle input change with debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer
    debounceTimer.current = setTimeout(() => {
      searchLocations(query);
    }, 500);
  };

  // Select a result from dropdown
  const selectResult = (result: SearchResult) => {
    onChange({
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      address: result.display_name,
    });
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=pl&limit=1`
      );
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        onChange({
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
          address: result.display_name,
        });
        setSearchQuery('');
        setSearchResults([]);
        setShowResults(false);
      } else {
        alert('Nie znaleziono lokalizacji. Spróbuj innej nazwy.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      alert('Błąd wyszukiwania lokalizacji');
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          {isSearching ? (
            <Loader2 className="w-5 h-5 text-gov-primary absolute left-3 top-1/2 -translate-y-1/2 animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-govMuted absolute left-3 top-1/2 -translate-y-1/2" />
          )}
          <input
            type="text"
            value={searchQuery}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            onFocus={() => searchResults.length > 0 && setShowResults(true)}
            onBlur={() => setTimeout(() => setShowResults(false), 200)}
            placeholder="Wpisz adres, ulicę lub miasto..."
            className="w-full pl-10 pr-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
          />
          
          {/* Autocomplete dropdown */}
          {showResults && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-govBorder shadow-lg z-50 max-h-60 overflow-y-auto">
              {searchResults.map((result, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => selectResult(result)}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-blue-50 border-b border-govBorder last:border-b-0 focus:outline-none focus:bg-blue-50"
                >
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gov-primary mt-0.5 flex-shrink-0" />
                    <span className="text-govText">{result.display_name}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={isSearching || !searchQuery.trim()}
          className="px-6 py-2 bg-gov-primary text-white hover:bg-gov-primary-dark disabled:bg-govMuted disabled:cursor-not-allowed transition-colors text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          {isSearching ? 'Szukam...' : 'Szukaj'}
        </button>
      </div>

      {/* Selected Location Display */}
      {value && (
        <div className="bg-blue-50 border border-gov-primary p-4 flex items-start gap-3">
          <MapPin className="w-5 h-5 text-gov-primary mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gov-primary">
              Wybrana lokalizacja:
            </p>
            <p className="text-sm text-govText truncate">
              {value.address || `${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}`}
            </p>
            <p className="text-xs text-govMuted mt-1">
              Współrzędne: {value.lat.toFixed(6)}, {value.lng.toFixed(6)}
            </p>
          </div>
        </div>
      )}

      {/* Manual Coordinates Input (Advanced) */}
      <details className="text-sm">
        <summary className="cursor-pointer text-govMuted hover:text-govText">
          Zaawansowane: Wprowadź współrzędne ręcznie
        </summary>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-govMuted mb-1">Szerokość geograficzna</label>
            <input
              type="number"
              step="0.000001"
              value={value?.lat || ''}
              onChange={(e) => {
                const lat = parseFloat(e.target.value);
                if (!isNaN(lat) && value) {
                  onChange({ ...value, lat });
                }
              }}
              placeholder="52.2297"
              className="w-full px-3 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-govMuted mb-1">Długość geograficzna</label>
            <input
              type="number"
              step="0.000001"
              value={value?.lng || ''}
              onChange={(e) => {
                const lng = parseFloat(e.target.value);
                if (!isNaN(lng) && value) {
                  onChange({ ...value, lng });
                }
              }}
              placeholder="21.0122"
              className="w-full px-3 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
            />
          </div>
        </div>
      </details>

      {/* Help Text */}
      <p className="text-xs text-govMuted">
        <Lightbulb className="w-4 h-4 inline-block mr-1" />
        Możesz wpisać nazwę ulicy, miasta lub miejsca (np. "Dworzec Centralny Warszawa")
      </p>
    </div>
  );
}