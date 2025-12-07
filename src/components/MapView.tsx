import { useState, useEffect } from 'react';
import { MapPin, Loader2, Filter, Calendar } from 'lucide-react';
import { getAllFoundItems, FoundItem } from '../utils/api';

const ITEM_TYPE_COLORS: Record<string, string> = {
  wallet: 'bg-green-500',
  keys: 'bg-yellow-500',
  phone: 'bg-blue-500',
  document: 'bg-red-500',
  pet: 'bg-pink-500',
  bag: 'bg-purple-500',
  jewelry: 'bg-amber-500',
  glasses: 'bg-cyan-500',
  watch: 'bg-indigo-500',
  electronics: 'bg-gray-500',
  clothing: 'bg-orange-500',
  other: 'bg-gray-400',
};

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

export function MapView() {
  const [items, setItems] = useState<FoundItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<FoundItem | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      const response = await getAllFoundItems();
      setItems(response.items);
      console.log('Loaded items:', response.items);
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredItems = filterType === 'all'
    ? items
    : items.filter(item => item.itemType === filterType);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Ładowanie znalezisk...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Znalezione przedmioty
            </h2>
            <p className="text-gray-600 mt-1">
              {filteredItems.length} {filteredItems.length === 1 ? 'przedmiot' : 'przedmiotów'} w bazie
            </p>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Wszystkie kategorie</option>
              {Object.entries(ITEM_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">
              {filterType === 'all'
                ? 'Brak znalezionych przedmiotów w bazie'
                : 'Brak przedmiotów w tej kategorii'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-blue-500 hover:shadow-lg transition-all text-left"
              >
                {/* Image */}
                {item.imageUrl && (
                  <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gray-100">
                    <img
                      src={item.imageUrl}
                      alt={item.description}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Type Badge */}
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`${
                      ITEM_TYPE_COLORS[item.itemType] || ITEM_TYPE_COLORS.other
                    } text-white text-xs px-3 py-1 rounded-full`}
                  >
                    {ITEM_TYPE_LABELS[item.itemType] || 'Inne'}
                  </span>
                  {item.aiData?.color && (
                    <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                      {item.aiData.color}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-gray-900 font-medium line-clamp-2 mb-3">
                  {item.description}
                </p>

                {/* Location & Date */}
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">
                      {item.location.address || `${item.location.lat.toFixed(4)}, ${item.location.lng.toFixed(4)}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {new Date(item.foundDate).toLocaleDateString('pl-PL')}
                    </span>
                  </div>
                </div>

                {/* AI Features */}
                {item.aiData?.unique_features && item.aiData.unique_features.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Cechy szczególne:</p>
                    <div className="flex flex-wrap gap-1">
                      {item.aiData.unique_features.slice(0, 2).map((feature, i) => (
                        <span
                          key={i}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            {selectedItem.imageUrl && (
              <div className="aspect-video bg-gray-100">
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.description}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="p-6 space-y-4">
              {/* Type Badge */}
              <div className="flex items-center gap-2">
                <span
                  className={`${
                    ITEM_TYPE_COLORS[selectedItem.itemType] || ITEM_TYPE_COLORS.other
                  } text-white text-sm px-4 py-1.5 rounded-full`}
                >
                  {ITEM_TYPE_LABELS[selectedItem.itemType] || 'Inne'}
                </span>
                {selectedItem.aiData?.color && (
                  <span className="text-sm text-gray-700 bg-gray-100 px-3 py-1.5 rounded-full">
                    Kolor: {selectedItem.aiData.color}
                  </span>
                )}
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Opis:</h3>
                <p className="text-gray-700">{selectedItem.description}</p>
              </div>

              {/* AI Analysis */}
              {selectedItem.aiData && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-3">AI rozpoznało:</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {selectedItem.aiData.brand && (
                      <div>
                        <span className="text-gray-600">Marka:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {selectedItem.aiData.brand}
                        </span>
                      </div>
                    )}
                    {selectedItem.aiData.model && (
                      <div>
                        <span className="text-gray-600">Model:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {selectedItem.aiData.model}
                        </span>
                      </div>
                    )}
                    {selectedItem.aiData.condition && (
                      <div>
                        <span className="text-gray-600">Stan:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {selectedItem.aiData.condition}
                        </span>
                      </div>
                    )}
                  </div>

                  {selectedItem.aiData.unique_features.length > 0 && (
                    <div className="mt-3">
                      <span className="text-gray-600 text-sm">Cechy szczególne:</span>
                      <ul className="ml-4 mt-2 space-y-1">
                        {selectedItem.aiData.unique_features.map((feature, i) => (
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
                    Lokalizacja:
                  </h4>
                  <p className="text-gray-700">
                    {selectedItem.location.address || 'Brak adresu'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedItem.location.lat.toFixed(6)}, {selectedItem.location.lng.toFixed(6)}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Data znalezienia:
                  </h4>
                  <p className="text-gray-700">
                    {new Date(selectedItem.foundDate).toLocaleDateString('pl-PL', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              {/* Verification Question */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-900 mb-2">
                  Pytanie weryfikacyjne:
                </h4>
                <p className="text-sm text-yellow-800">
                  {selectedItem.verificationQuestion}
                </p>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setSelectedItem(null)}
                className="w-full bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
