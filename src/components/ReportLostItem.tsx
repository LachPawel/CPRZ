import { useState } from 'react';
import { Search, Loader2, ArrowLeft, MapPin, Calendar, Mail } from 'lucide-react';
import { submitLostItem } from '../utils/api';
import { LocationPicker } from './LocationPicker';

const ITEM_TYPES = [
  { value: 'wallet', label: 'Portfel' },
  { value: 'keys', label: 'Klucze' },
  { value: 'phone', label: 'Telefon' },
  { value: 'document', label: 'Dokumenty' },
  { value: 'bag', label: 'Torba/Plecak' },
  { value: 'jewelry', label: 'Biżuteria' },
  { value: 'glasses', label: 'Okulary' },
  { value: 'watch', label: 'Zegarek' },
  { value: 'electronics', label: 'Elektronika' },
  { value: 'pet', label: 'Zwierzę' },
  { value: 'clothing', label: 'Odzież' },
  { value: 'other', label: 'Inne' },
];

interface Props {
  onBack: () => void;
  onSubmitted: (itemId: string) => void;
}

export function ReportLostItem({ onBack, onSubmitted }: Props) {
  const [itemType, setItemType] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [searchRadius, setSearchRadius] = useState(5);
  const [lostDate, setLostDate] = useState(new Date().toISOString().split('T')[0]);
  const [ownerContact, setOwnerContact] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!location) {
      setError('Proszę wybrać lokalizację na mapie');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await submitLostItem({
        itemType,
        description,
        location,
        searchRadius,
        lostDate,
        ownerContact: ownerContact || undefined,
      });

      console.log('Lost item submitted:', result);
      
      // Navigate to matches view
      onSubmitted(result.itemId);
    } catch (err: any) {
      console.error('Submit error:', err);
      setError(`Błąd podczas zapisywania: ${err.message}`);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Powrót
      </button>

      <div className="bg-white dark:bg-stone-800 rounded-2xl shadow-xl overflow-hidden border border-stone-100 dark:border-stone-700">
        <div className="bg-gradient-to-r from-stone-700 to-stone-600 dark:from-stone-600 dark:to-stone-500 p-8">
          <h2 className="text-3xl font-bold text-white">Zgłoś zgubiony przedmiot</h2>
          <p className="text-stone-100 dark:text-stone-200 mt-2">AI automatycznie wyszuka najlepsze dopasowania</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Item Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              1. Co zgubiłeś/aś? *
            </label>
            <select
              value={itemType}
              onChange={(e) => setItemType(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition-all"
              required
            >
              <option value="">-- Wybierz kategorię --</option>
              {ITEM_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              2. Opisz szczegółowo przedmiot *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              placeholder="Podaj jak najwięcej szczegółów: kolor, marka, rozmiar, unikalne cechy, co się w środku znajduje..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition-all"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              💡 Im dokładniejszy opis, tym większa szansa na dopasowanie przez AI
            </p>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              <MapPin className="w-4 h-4 inline mr-2" />
              3. Gdzie zgubiłeś/aś? *
            </label>
            <LocationPicker
              value={location}
              onChange={setLocation}
            />
          </div>

          {/* Search Radius */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              4. Promień wyszukiwania: {searchRadius} km
            </label>
            <input
              type="range"
              min="1"
              max="50"
              value={searchRadius}
              onChange={(e) => setSearchRadius(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-amber-700 dark:accent-amber-500"
            />
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>1 km</span>
              <span>50 km</span>
            </div>
          </div>

          {/* Lost Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              <Calendar className="w-4 h-4 inline mr-2" />
              5. Kiedy zgubiłeś/aś? *
            </label>
            <input
              type="date"
              value={lostDate}
              onChange={(e) => setLostDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition-all"
              required
            />
          </div>

          {/* Contact */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              <Mail className="w-4 h-4 inline mr-2" />
              6. Twój kontakt (opcjonalnie)
            </label>
            <input
              type="text"
              value={ownerContact}
              onChange={(e) => setOwnerContact(e.target.value)}
              placeholder="Email lub telefon"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition-all"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4">
              <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !location}
            className="w-full bg-gradient-to-r from-stone-700 to-stone-600 dark:from-stone-600 dark:to-stone-500 text-white py-4 rounded-full font-semibold hover:from-stone-800 hover:to-stone-700 dark:hover:from-stone-700 dark:hover:to-stone-600 disabled:from-stone-300 disabled:to-stone-400 dark:disabled:from-stone-700 dark:disabled:to-stone-600 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                AI wyszukuje dopasowań...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Szukaj w bazie znalezisk
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}