import { useState, useRef, ChangeEvent } from 'react';
import { Upload, Loader2, Check, ArrowLeft, MapPin, Calendar, Mail } from 'lucide-react';
import { analyzeFoundImage, submitFoundItem, ImageAnalysisResult } from '../utils/api';
import { LocationPicker } from './LocationPicker';

interface Props {
  onBack: () => void;
}

export function UploadFoundItem({ onBack }: Props) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [filePath, setFilePath] = useState<string>('');
  
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [foundDate, setFoundDate] = useState(new Date().toISOString().split('T')[0]);
  const [finderContact, setFinderContact] = useState('');
  const [verificationQuestion, setVerificationQuestion] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [matchesCount, setMatchesCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Image = reader.result as string;
      setImagePreview(base64Image);
      
      // Analyze with AI after preview is set
      setIsAnalyzing(true);
      try {
        const result = await analyzeFoundImage(base64Image, file.name);
        
        setFilePath(result.filePath);
        setAiAnalysis(result.analysis);
        setDescription(result.analysis.suggested_description);
        setVerificationQuestion(result.analysis.verification_question);
        
        console.log('AI Analysis complete:', result.analysis);
      } catch (err: any) {
        console.error('Analysis error:', err);
        setError(`Błąd analizy obrazu: ${err.message}`);
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!location) {
      setError('Proszę wybrać lokalizację na mapie');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await submitFoundItem({
        filePath,
        itemType: aiAnalysis?.item_type || 'other',
        description,
        aiData: aiAnalysis!,
        location,
        foundDate,
        finderContact: finderContact || undefined,
        verificationQuestion,
      });

      console.log('Found item submitted:', result);
      setMatchesCount(result.matchesCount);
      setSubmitSuccess(true);
      
      // Reset after 3 seconds
      setTimeout(() => {
        onBack();
      }, 3000);
    } catch (err: any) {
      console.error('Submit error:', err);
      setError(`Błąd podczas zapisywania: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-xl text-center border border-gray-100 dark:border-gray-700">
          <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Dziękujemy!
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
            Znaleziony przedmiot został zgłoszony do systemu.
          </p>
          {matchesCount > 0 && (
            <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800">
              <p className="text-indigo-900 dark:text-indigo-200 font-semibold">
                🎯 Znaleziono {matchesCount} potencjalnych dopasowań!
              </p>
              <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-2">
                Właściciele zostaną automatycznie powiadomieni.
              </p>
            </div>
          )}
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
            Przekierowywanie do strony głównej...
          </p>
        </div>
      </div>
    );
  }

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
        <div className="bg-gradient-to-r from-amber-700 to-amber-600 dark:from-amber-600 dark:to-amber-500 p-8">
          <h2 className="text-3xl font-bold text-white">Zgłoś znaleziony przedmiot</h2>
          <p className="text-amber-100 dark:text-amber-200 mt-2">AI automatycznie rozpozna przedmiot ze zdjęcia</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              1. Zdjęcie znalezionego przedmiotu *
            </label>
            
            {!imagePreview ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-stone-300 dark:border-stone-600 rounded-2xl p-12 hover:border-amber-600 dark:hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-all flex flex-col items-center text-center"
              >
                <Upload className="w-12 h-12 text-stone-400 dark:text-stone-500 mb-4" />
                <p className="text-stone-600 dark:text-stone-300 font-medium">
                  Kliknij lub przeciągnij zdjęcie tutaj
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Obsługiwane formaty: JPG, PNG (max 10MB)
                </p>
              </button>
            ) : (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-2xl ring-1 ring-gray-200 dark:ring-gray-700"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview('');
                    setImageFile(null);
                    setAiAnalysis(null);
                  }}
                  className="absolute top-4 right-4 bg-white dark:bg-gray-800 rounded-full px-4 py-2 shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600"
                >
                  Zmień zdjęcie
                </button>
                
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <div className="bg-white dark:bg-stone-800 rounded-2xl p-6 text-center shadow-2xl">
                      <Loader2 className="w-8 h-8 text-amber-700 dark:text-amber-500 animate-spin mx-auto mb-3" />
                      <p className="text-sm font-medium text-stone-900 dark:text-white">AI analizuje zdjęcie...</p>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* AI Analysis Results */}
          {aiAnalysis && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-6">
              <h3 className="font-semibold text-amber-900 dark:text-amber-200 mb-4 flex items-center gap-2">
                <Check className="w-5 h-5" />
                AI rozpoznało przedmiot:
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Typ:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">
                    {aiAnalysis.item_type}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Kolor:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">
                    {aiAnalysis.color}
                  </span>
                </div>
                {aiAnalysis.brand && (
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Marka:</span>
                    <span className="ml-2 font-medium text-gray-900 dark:text-white">
                      {aiAnalysis.brand}
                    </span>
                  </div>
                )}
                {aiAnalysis.unique_features.length > 0 && (
                  <div className="col-span-2">
                    <span className="text-gray-600 dark:text-gray-400">Cechy szczególne:</span>
                    <ul className="ml-6 mt-2 list-disc">
                      {aiAnalysis.unique_features.map((feature, i) => (
                        <li key={i} className="text-gray-900 dark:text-white">{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              2. Opis (wygenerowany przez AI, możesz edytować) *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all"
              required
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              <MapPin className="w-4 h-4 inline mr-2" />
              3. Gdzie znalazłeś/aś przedmiot? *
            </label>
            <LocationPicker
              value={location}
              onChange={setLocation}
            />
          </div>

          {/* Found Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              <Calendar className="w-4 h-4 inline mr-2" />
              4. Data znalezienia *
            </label>
            <input
              type="date"
              value={foundDate}
              onChange={(e) => setFoundDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all"
              required
            />
          </div>

          {/* Verification Question */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              5. Pytanie weryfikacyjne (AI sugeruje) *
            </label>
            <input
              type="text"
              value={verificationQuestion}
              onChange={(e) => setVerificationQuestion(e.target.value)}
              placeholder="Tylko właściciel będzie znał odpowiedź"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Przykład: "Jakiego koloru jest brelok?" lub "Co znajduje się w portfelu?"
            </p>
          </div>

          {/* Contact (optional) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              <Mail className="w-4 h-4 inline mr-2" />
              6. Twój kontakt (opcjonalnie)
            </label>
            <input
              type="text"
              value={finderContact}
              onChange={(e) => setFinderContact(e.target.value)}
              placeholder="Email lub telefon"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4">
              <p className="text-sm text-red-800 dark:text-red-200 font-semibold mb-2">Błąd podczas uploadu:</p>
              <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
              <details className="mt-3">
                <summary className="text-xs text-red-600 dark:text-red-400 cursor-pointer hover:text-red-800 dark:hover:text-red-300">
                  💡 Wskazówki rozwiązania problemu
                </summary>
                <div className="mt-2 text-xs text-red-700 dark:text-red-300 space-y-1">
                  <p>• Sprawdź czy zdjęcie jest mniejsze niż 10MB</p>
                  <p>• Użyj formatu JPG lub PNG</p>
                  <p>• Jeśli problem się powtarza, poczekaj chwilę i spróbuj ponownie</p>
                  <p>• Otwórz konsolę przeglądarki (F12) aby zobaczyć szczegóły błędu</p>
                </div>
              </details>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !aiAnalysis || !location}
            className="w-full bg-gradient-to-r from-amber-700 to-amber-600 dark:from-amber-600 dark:to-amber-500 text-white py-4 rounded-full font-semibold hover:from-amber-800 hover:to-amber-700 dark:hover:from-amber-700 dark:hover:to-amber-600 disabled:from-stone-300 disabled:to-stone-400 dark:disabled:from-stone-700 dark:disabled:to-stone-600 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Zapisywanie...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Zgłoś znalezienie
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}