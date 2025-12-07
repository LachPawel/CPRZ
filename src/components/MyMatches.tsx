import { useState, useEffect } from 'react';
import { Loader2, Search, AlertCircle, CheckCircle, MapPin, Calendar } from 'lucide-react';
import { getLostItemMatches, Match } from '../utils/api';

interface Props {
  lostItemId: string;
}

const ITEM_TYPE_LABELS: Record<string, string> = {
  wallet: 'Portfel',
  keys: 'Klucze',
  phone: 'Telefon',
  document: 'Dokumenty',
  pet: 'Zwierzę',
  bag: 'Torba/Plecak',
  jewelry: 'Biżuteria',
  glasses: 'Okulary',
  watch: 'Zegarek',
  electronics: 'Elektronika',
  clothing: 'Odzież',
  other: 'Inne',
};

export function MyMatches({ lostItemId }: Props) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [verificationAnswer, setVerificationAnswer] = useState('');

  useEffect(() => {
    loadMatches();
    
    // Auto-refresh every 30 seconds to check for new matches
    const interval = setInterval(loadMatches, 30000);
    return () => clearInterval(interval);
  }, [lostItemId]);

  const loadMatches = async () => {
    try {
      const response = await getLostItemMatches(lostItemId);
      setMatches(response.matches);
      console.log('Loaded matches:', response.matches);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 80) return 'bg-blue-500';
    if (score >= 70) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Bardzo wysokie dopasowanie';
    if (score >= 80) return 'Wysokie dopasowanie';
    if (score >= 70) return 'Średnie dopasowanie';
    return 'Niskie dopasowanie';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-amber-700 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Wyszukiwanie dopasowań...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
            <Search className="w-6 h-6 text-amber-700 dark:text-amber-500" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Twoje dopasowania
            </h2>
            <p className="text-gray-600">
              {matches.length === 0
                ? 'Brak dopasowań'
                : `Znaleziono ${matches.length} ${matches.length === 1 ? 'dopasowanie' : 'dopasowań'}`}
            </p>
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Nie znaleziono jeszcze dopasowań
            </h3>
            <p className="text-gray-600 mb-6">
              AI wyszukuje dopasowania automatycznie. Sprawdź ponownie później.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto text-left">
              <h4 className="font-semibold text-blue-900 mb-2">💡 Wskazówki:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Sprawdzaj tę stronę regularnie</li>
                <li>• Nowe znaleziska są dodawane codziennie</li>
                <li>• System działa 24/7 i automatycznie wyszukuje dopasowania</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match) => (
              <button
                key={match.id}
                onClick={() => setSelectedMatch(match)}
                className="w-full bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-amber-600 hover:shadow-lg transition-all text-left"
              >
                <div className="flex items-start gap-6">
                  {/* Image */}
                  {match.foundItem?.imageUrl && (
                    <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      <img
                        src={match.foundItem.imageUrl}
                        alt="Found item"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Score Badge */}
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className={`${getScoreColor(match.similarityScore)} text-white text-sm font-bold px-4 py-1.5 rounded-full`}
                      >
                        {match.similarityScore}% Match
                      </span>
                      <span className="text-sm text-gray-600">
                        {getScoreLabel(match.similarityScore)}
                      </span>
                    </div>

                    {/* Type */}
                    <p className="text-sm text-gray-600 mb-2">
                      Typ: <span className="font-medium text-gray-900">
                        {ITEM_TYPE_LABELS[match.foundItem?.itemType || 'other']}
                      </span>
                    </p>

                    {/* Description */}
                    <p className="text-gray-900 font-medium mb-3 line-clamp-2">
                      {match.foundItem?.description}
                    </p>

                    {/* Location & Date */}
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate max-w-xs">
                          {match.foundItem?.location.address || 'Lokalizacja niedostępna'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {match.foundItem?.foundDate
                            ? new Date(match.foundItem.foundDate).toLocaleDateString('pl-PL')
                            : 'Data nieznana'}
                        </span>
                      </div>
                    </div>

                    {/* AI Features Preview */}
                    {match.foundItem?.aiData?.unique_features && match.foundItem.aiData.unique_features.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {match.foundItem.aiData.unique_features.slice(0, 3).map((feature, i) => (
                          <span
                            key={i}
                            className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Arrow */}
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-amber-700 dark:text-amber-500">
                      →
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Match Detail Modal */}
      {selectedMatch && selectedMatch.foundItem && (
        <div
          className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Score Header */}
            <div className="bg-gradient-to-r from-amber-700 to-amber-600 dark:from-amber-600 dark:to-amber-500 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">
                    Dopasowanie {selectedMatch.similarityScore}%
                  </h3>
                  <p className="text-amber-100">
                    {getScoreLabel(selectedMatch.similarityScore)}
                  </p>
                </div>
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
                  <span className="text-3xl font-bold">
                    {selectedMatch.similarityScore}%
                  </span>
                </div>
              </div>
            </div>

            {/* Image */}
            {selectedMatch.foundItem.imageUrl && (
              <div className="aspect-video bg-gray-100">
                <img
                  src={selectedMatch.foundItem.imageUrl}
                  alt="Found item"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="p-6 space-y-6">
              {/* Description */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Opis znalezionego przedmiotu:</h4>
                <p className="text-gray-700">{selectedMatch.foundItem.description}</p>
              </div>

              {/* AI Analysis */}
              {selectedMatch.foundItem.aiData && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-3">AI rozpoznało:</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <span className="text-gray-600">Typ:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {ITEM_TYPE_LABELS[selectedMatch.foundItem.itemType] || 'Inne'}
                      </span>
                    </div>
                    {selectedMatch.foundItem.aiData.color && (
                      <div>
                        <span className="text-gray-600">Kolor:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {selectedMatch.foundItem.aiData.color}
                        </span>
                      </div>
                    )}
                    {selectedMatch.foundItem.aiData.brand && (
                      <div>
                        <span className="text-gray-600">Marka:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {selectedMatch.foundItem.aiData.brand}
                        </span>
                      </div>
                    )}
                  </div>

                  {selectedMatch.foundItem.aiData.unique_features.length > 0 && (
                    <div>
                      <span className="text-gray-600 text-sm">Cechy szczególne:</span>
                      <ul className="ml-4 mt-2 space-y-1">
                        {selectedMatch.foundItem.aiData.unique_features.map((feature, i) => (
                          <li key={i} className="text-sm text-gray-900 list-disc">
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Location & Date */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Miejsce znalezienia:
                  </h4>
                  <p className="text-gray-700">
                    {selectedMatch.foundItem.location.address || 'Brak adresu'}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Data znalezienia:
                  </h4>
                  <p className="text-gray-700">
                    {new Date(selectedMatch.foundItem.foundDate).toLocaleDateString('pl-PL', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              {/* Verification */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Weryfikacja właściciela:
                </h4>
                <p className="text-sm text-yellow-800 mb-3">
                  <strong>Pytanie:</strong> {selectedMatch.foundItem.verificationQuestion}
                </p>
                <input
                  type="text"
                  value={verificationAnswer}
                  onChange={(e) => setVerificationAnswer(e.target.value)}
                  placeholder="Wpisz odpowiedź..."
                  className="w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                />
                <p className="text-xs text-yellow-700 mt-2">
                  💡 Odpowiedź potwierdzi, że to Twój przedmiot
                </p>
              </div>

              {/* Contact Info */}
              {selectedMatch.foundItem.finderContact && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-semibold text-green-900 mb-2">Kontakt do znalazcy:</h4>
                  <p className="text-green-800 font-mono">
                    {selectedMatch.foundItem.finderContact}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    alert('Funkcja kontaktu będzie dostępna po weryfikacji odpowiedzi przez system.');
                  }}
                  className="flex-1 bg-amber-700 dark:bg-amber-600 text-white py-3 rounded-xl font-semibold hover:bg-amber-800 dark:hover:bg-amber-700 transition-colors"
                >
                  To jest mój przedmiot!
                </button>
                <button
                  onClick={() => setSelectedMatch(null)}
                  className="flex-1 bg-gray-200 text-gray-900 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                >
                  To nie mój przedmiot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}