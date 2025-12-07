import { useState, useRef, ChangeEvent, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Building2, Upload, FileSpreadsheet, Check, Loader2, MapPin, Calendar, Trash2, Eye, Download, Camera, FileText, Plus, Edit2, ListChecks, User, Info } from 'lucide-react';
import { JSTSearch } from './JSTSearch';
import { JSTUnit } from '../data/jst';
import { analyzeFoundImage, ImageAnalysisResult } from '../utils/api';
import { LocationPicker } from './LocationPicker';
import { validateAndMapCategory, STANDARD_CATEGORIES } from '../utils/categoryMapping';
import { CSVImport } from './CSVImport';
import { compressImage, revokeImageUrl, formatFileSize, CompressedImage } from '../utils/imageCompression';
import { InfoTooltip } from './InfoTooltip';

interface Props {
  onBack?: () => void;
}

type Step = 1 | 2 | 3 | 4;

interface RegistryData {
  jstUnit: JSTUnit | null;
  inputMode: 'ai' | 'manual';
  items: RegistryItem[];
  // Temporary item for verification
  tempItem: RegistryItem | null;
}

export interface RegistryItem {
  id: string;
  // Dane podstawowe
  category: string;
  description: string;
  location: { lat: number; lng: number; address?: string };
  foundDate: string;
  receptionDate: string;
  storageLocation: string;
  status: string;
  contactInfo: string;
  
  // Dane opcjonalne
  photoObjectUrl?: string; // URL.createObjectURL() - memory efficient!
  photoUrl?: string; // URL na serwerze (po upload)
  verificationQuestion?: string;
  
  // Metadata
  aiData?: ImageAnalysisResult;
  compressedSize?: number;
  originalSize?: number;
  width?: number;
  height?: number;
}

export function OfficialWizard({ onBack }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [data, setData] = useState<RegistryData>({
    jstUnit: {
      id: 'maz_warszawa',
      name: 'Warszawa',
      county: 'm.st. Warszawa',
      voivodeship: 'Mazowieckie',
      type: 'miasto'
    },
    inputMode: 'ai',
    items: [],
    tempItem: null,
  });

  // Cleanup URLs when component unmounts
  useEffect(() => {
    return () => {
      data.items.forEach(item => {
        if (item.photoObjectUrl) {
          revokeImageUrl(item.photoObjectUrl);
        }
      });
      if (data.tempItem?.photoObjectUrl) {
        revokeImageUrl(data.tempItem.photoObjectUrl);
      }
    };
  }, [data.items, data.tempItem]);

  const addItem = (item: RegistryItem) => {
    setData(prev => ({
      ...prev,
      items: [...prev.items, item],
      tempItem: null, // Clear temp after adding
    }));
  };

  const removeItem = (itemId: string) => {
    const item = data.items.find(i => i.id === itemId);
    if (item?.photoObjectUrl) {
      revokeImageUrl(item.photoObjectUrl);
    }
    setData(prev => ({
      ...prev,
      items: prev.items.filter(i => i.id !== itemId),
    }));
  };

  const updateItem = (itemId: string, updates: Partial<RegistryItem>) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(i => i.id === itemId ? { ...i, ...updates } : i),
    }));
  };

  return (
    <div className="min-h-screen bg-govBgPage">
      {/* Skip links */}
      <a href="#main-content" className="skip-link">
        Przejdź do treści
      </a>

      {/* Header */}
      <header className="bg-white border-b-2 border-govBorder">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 className="w-7 h-7 text-gov-primary" />
              <div>
                <h1 className="text-xl font-semibold text-govText">
                  Centralna Platforma Rzeczy Znalezionych
                </h1>
                <p className="text-xs text-govMuted">
                  System digitalizacji dla dane.gov.pl
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-govText">
              <button 
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2 px-3 py-1.5 border border-govBorder hover:border-gov-primary hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-gov-primary transition-colors"
              >
                <User className="w-4 h-4 text-gov-primary" />
                <span className="font-semibold">Jan Kowalski</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="bg-white border-b border-govBorder">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <nav aria-label="Postęp procesu rejestracji">
            <ol className="flex items-center justify-between gap-2">
              {[
                { num: 1, label: 'Formularz', icon: FileText },
                { num: 2, label: 'Weryfikacja', icon: Check },
                { num: 3, label: 'Lista robocza', icon: Upload },
                { num: 4, label: 'Eksport', icon: Download },
              ].map((s) => {
                const Icon = s.icon;
                const isCompleted = step > s.num;
                const isCurrent = step === s.num;
                
                return (
                  <li key={s.num} className="flex-1">
                    <div
                      className={`flex flex-col md:flex-row items-center gap-2 px-2 md:px-4 py-3 border-2 transition-colors ${
                        step >= s.num
                          ? 'border-gov-primary bg-gov-primary text-white'
                          : 'border-govBorder bg-white text-govMuted'
                      }`}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      <div className={`flex items-center justify-center w-8 h-8 border-2 rounded-full ${
                        step >= s.num ? 'border-white' : 'border-govBorder'
                      }`}>
                        {isCompleted ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      <span className="text-xs md:text-sm font-semibold text-center">{s.label}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>

      {/* Main */}
      <main id="main-content" className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white border border-govBorder">
          <div className="border-b border-govBorder px-6 py-4 bg-govBgSection">
            <h2 className="text-lg font-semibold text-govText">
              {step === 1 && 'Krok 1: Wprowadzanie danych'}
              {step === 2 && 'Krok 2: Weryfikacja pozycji'}
              {step === 3 && 'Krok 3: Lista robocza'}
              {step === 4 && 'Krok 4: Generowanie eksportu'}
            </h2>
            <p className="mt-1 text-sm text-govMuted">
              {step === 1 && 'Cel: Digitalizacja rzeczy znalezionych, automatyzacja i przyspieszenie wprowadzania'}
              {step === 2 && 'Sprawdź poprawność danych przed dodaniem.'}
              {step === 3 && 'Przegląd, edycja i zarządzanie pozycjami.'}
              {step === 4 && 'Pobierz CSV lub JSON gotowy do wgrania na dane.gov.pl'}
            </p>
          </div>

          <div className="px-6 py-6">
            {step === 1 && <Step1Form data={data} setData={setData} onNext={() => setStep(2)} />}
            {step === 2 && <Step2Verify data={data} addItem={addItem} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
            {step === 3 && <Step3WorkList data={data} removeItem={removeItem} updateItem={updateItem} onNext={() => setStep(4)} onAddAnother={() => setStep(1)} />}
            {step === 4 && <Step4Export data={data} onBack={() => setStep(3)} />}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t-2 border-govBorder mt-16">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center">
          <p className="text-sm text-govMuted">
            HackNation 2025 – Integracja z{' '}
            <a href="https://dane.gov.pl" className="text-gov-primary hover:underline font-semibold" target="_blank" rel="noopener noreferrer">
              dane.gov.pl
            </a>
          </p>
        </div>
      </footer>

      {/* Modal profilu użytkownika */}
      {showProfileModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowProfileModal(false)}>
          <div className="bg-white border-2 border-govBorder max-w-2xl w-full max-h-[90vh] overflow-y-auto modal-scroll" onClick={(e) => e.stopPropagation()}>
            <div className="border-b-2 border-govBorder px-6 py-4 bg-govBgSection flex items-center justify-between">
              <h3 className="text-lg font-semibold text-govText">Profil urzędnika</h3>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="text-govMuted hover:text-govText focus:outline-none"
                aria-label="Zamknij"
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-6 space-y-6">
              {/* Dane osobowe */}
              <div>
                <h4 className="text-sm font-semibold text-govText mb-3 pb-2 border-b border-govBorder">Dane osobowe</h4>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-govMuted mb-1">Imię i nazwisko:</dt>
                    <dd className="text-govText font-semibold">Jan Kowalski</dd>
                  </div>
                  <div>
                    <dt className="text-govMuted mb-1">Stanowisko:</dt>
                    <dd className="text-govText font-semibold">Inspektor ds. Rzeczy Znalezionych</dd>
                  </div>
                  <div>
                    <dt className="text-govMuted mb-1">Email:</dt>
                    <dd className="text-govText">j.kowalski@um.warszawa.pl</dd>
                  </div>
                  <div>
                    <dt className="text-govMuted mb-1">Telefon:</dt>
                    <dd className="text-govText">22 443 00 11</dd>
                  </div>
                </dl>
              </div>

              {/* Miejsce pracy */}
              <div>
                <h4 className="text-sm font-semibold text-govText mb-3 pb-2 border-b border-govBorder">Miejsce pracy</h4>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-govMuted mb-1">Jednostka:</dt>
                    <dd className="text-govText font-semibold">Urząd m.st. Warszawy</dd>
                  </div>
                  <div>
                    <dt className="text-govMuted mb-1">Wydział:</dt>
                    <dd className="text-govText font-semibold">Wydział Rzeczy Znalezionych</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-govMuted mb-1">Adres:</dt>
                    <dd className="text-govText">ul. Senatorska 30, 00-082 Warszawa</dd>
                  </div>
                  <div>
                    <dt className="text-govMuted mb-1">Pokój:</dt>
                    <dd className="text-govText">205</dd>
                  </div>
                  <div>
                    <dt className="text-govMuted mb-1">Telefon biurowy:</dt>
                    <dd className="text-govText">22 443 00 00</dd>
                  </div>
                </dl>
              </div>

              {/* Dane auto-wypełniane */}
              <div>
                <h4 className="text-sm font-semibold text-govText mb-3 pb-2 border-b border-govBorder">Dane auto-wypełniane w formularzu</h4>
                <div className="bg-blue-50 border border-gov-primary p-4 space-y-3 text-sm">
                  <div>
                    <div className="text-govMuted mb-1">Miejsce przechowywania:</div>
                    <div className="text-govText font-mono text-xs bg-white border border-govBorder p-2">
                      Urząd m.st. Warszawy, ul. Senatorska 30, pok. 205
                    </div>
                  </div>
                  <div>
                    <div className="text-govMuted mb-1">Kontakt do jednostki:</div>
                    <div className="text-govText font-mono text-xs bg-white border border-govBorder p-2">
                      Urząd m.st. Warszawy, Wydział Rzeczy Znalezionych, ul. Senatorska 30, tel. 22 443 00 00, rzeczyznalezione@um.warszawa.pl
                    </div>
                  </div>
                  <div>
                    <div className="text-govMuted mb-1">Jednostka samorządu:</div>
                    <div className="text-govText font-mono text-xs bg-white border border-govBorder p-2">
                      Warszawa, m.st. Warszawa, woj. Mazowieckie
                    </div>
                  </div>
                </div>
                <p className="text-xs text-govMuted mt-3">
                  ℹ️ Te dane są automatycznie wstawiane do formularza na podstawie Twojego profilu. Możesz je edytować dla każdej pozycji osobno.
                </p>
              </div>
            </div>
            <div className="border-t border-govBorder px-6 py-4 bg-govBgSection flex justify-end">
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-6 py-2 bg-gov-primary text-white font-semibold hover:bg-gov-primary-dark focus:outline-none focus:ring-2 focus:ring-gov-primary"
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

// ============================================
// KROK 1: FORMULARZ - Tryb + JST + Dane
// ============================================
function Step1Form({
  data,
  setData,
  onNext,
}: {
  data: RegistryData;
  setData: (data: RegistryData) => void;
  onNext: () => void;
}) {
  // Temporary form state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [compressedImage, setCompressedImage] = useState<CompressedImage | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [filePath, setFilePath] = useState<string>('');

  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [foundDate, setFoundDate] = useState(new Date().toISOString().split('T')[0]);
  const [receptionDate, setReceptionDate] = useState(new Date().toISOString().split('T')[0]);
  const [storageLocation, setStorageLocation] = useState('Urząd m.st. Warszawy, ul. Senatorska 30, pok. 205');
  const [status, setStatus] = useState('przechowywany');
  const [contactInfo, setContactInfo] = useState('Urząd m.st. Warszawy, Wydział Rzeczy Znalezionych, ul. Senatorska 30, tel. 22 443 00 00, rzeczyznalezione@um.warszawa.pl');
  const [verificationQuestion, setVerificationQuestion] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setIsCompressing(true);

    try {
      // Compress image aggressively
      const compressed = await compressImage(file);
      setCompressedImage(compressed);
      
      console.log(`Image compressed: ${formatFileSize(compressed.originalSize)} → ${formatFileSize(compressed.compressedSize)}`);

      // Start AI analysis
      setIsAnalyzing(true);
      const result = await analyzeFoundImage(compressed.base64, file.name);
      setFilePath(result.filePath);
      setAiAnalysis(result.analysis);
      setDescription(result.analysis.suggested_description);
      setVerificationQuestion(result.analysis.verification_question);
      setCategory(validateAndMapCategory(result.analysis.item_type));
    } catch (err) {
      console.error('Image processing failed:', err);
      alert('Nie udało się przetworzyć zdjęcia. Spróbuj ponownie.');
    } finally {
      setIsCompressing(false);
      setIsAnalyzing(false);
    }
  };

  const handleSaveForVerification = () => {
    // Save to temporary state for verification in Step 2
    const tempItem: RegistryItem = {
      id: `temp-${Date.now()}`,
      category,
      description,
      location: location!,
      foundDate,
      receptionDate,
      storageLocation,
      status,
      contactInfo,
      photoObjectUrl: compressedImage?.objectUrl,
      photoUrl: filePath,
      verificationQuestion,
      aiData: aiAnalysis || undefined,
      compressedSize: compressedImage?.compressedSize,
      originalSize: compressedImage?.originalSize,
      width: compressedImage?.width,
      height: compressedImage?.height,
    };

    setData({ ...data, tempItem });
    onNext();
  };

  const canProceed = data.jstUnit && category && description && location && storageLocation && contactInfo;

  return (
    <div className="space-y-6">
      {/* Wybór trybu */}
      <fieldset className="pb-6 border-b border-govBorder">
        <legend className="text-base font-semibold text-govText mb-4">
          1. Wybierz tryb wprowadzania danych <span className="text-red-600">*</span>
        </legend>
        
        <div className="grid gap-4 md:grid-cols-2">
          {/* AI Mode */}
          <button
            type="button"
            onClick={() => setData({ ...data, inputMode: 'ai' })}
            className={`p-6 border-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-gov-primary ${
              data.inputMode === 'ai' ? 'border-gov-primary bg-blue-50' : 'border-govBorder hover:border-gov-primary'
            }`}
          >
            <Camera className={`w-8 h-8 mb-3 ${data.inputMode === 'ai' ? 'text-gov-primary' : 'text-govMuted'}`} />
            <div className="font-semibold text-govText mb-1">Automatyczne wprowadzanie</div>
            <div className="text-sm text-govMuted mb-3">
              Wgraj zdjęcie, AI wypełni wszystko automatycznie:
            </div>
            <ul className="text-xs text-govMuted space-y-1">
              <li>✓ Rozpoznanie przedmiotu</li>
              <li>✓ Automatyczny opis</li>
              <li>✓ Pytanie weryfikacyjne</li>
              <li>✓ Kategoryzacja</li>
            </ul>
          </button>

          {/* Manual Mode */}
          <button
            type="button"
            onClick={() => setData({ ...data, inputMode: 'manual' })}
            className={`p-6 border-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-gov-primary ${
              data.inputMode === 'manual' ? 'border-gov-primary bg-blue-50' : 'border-govBorder hover:border-gov-primary'
            }`}
          >
            <FileText className={`w-8 h-8 mb-3 ${data.inputMode === 'manual' ? 'text-gov-primary' : 'text-govMuted'}`} />
            <div className="font-semibold text-govText mb-1">Ręczne wprowadzanie</div>
            <div className="text-sm text-govMuted mb-3">
              Wypełnij formularz samodzielnie:
            </div>
            <ul className="text-xs text-govMuted space-y-1">
              <li>✓ Pełna kontrola</li>
              <li>✓ Bez zdjęcia</li>
              <li>✓ 17 pól zgodnych z dane.gov.pl</li>
            </ul>
          </button>
        </div>
      </fieldset>

      {/* Formularz danych - pokazuj zawsze (JST jest automatycznie ustawiona na Warszawę) */}
      <>
        {/* AI Mode: Photo Upload */}
        {data.inputMode === 'ai' && (
          <>
            <div>
              <label className="text-sm font-semibold text-govText block mb-3">
                2. Wgraj zdjęcie przedmiotu <span className="text-red-600">*</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id="photo-upload"
              />
              <label
                htmlFor="photo-upload"
                className="block border-2 border-dashed border-govBorder p-10 text-center cursor-pointer hover:border-gov-primary transition-colors bg-govBgSection"
              >
                {compressedImage ? (
                  <div className="flex flex-col items-center gap-3">
                    <img src={compressedImage.objectUrl} alt="Preview" className="w-40 h-40 object-cover border border-govBorder" />
                    <div className="text-sm text-govMuted">
                      Skompresowano: {formatFileSize(compressedImage.originalSize)} → {formatFileSize(compressedImage.compressedSize)}
                    </div>
                    {isAnalyzing && (
                      <div className="flex items-center gap-2 text-gov-primary">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-sm font-semibold">Analizuję AI (GPT-4 Vision)...</span>
                      </div>
                    )}
                    {aiAnalysis && !isAnalyzing && (
                      <div className="text-sm text-green-700 font-semibold">
                        <Check className="w-5 h-5 inline mr-1" />
                        Rozpoznano: {aiAnalysis.item_type}
                      </div>
                    )}
                  </div>
                ) : isCompressing ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 animate-spin text-gov-primary" />
                    <span className="text-sm text-govMuted">Kompresja obrazu...</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 mx-auto text-govMuted mb-3" />
                    <p className="text-sm text-govText font-semibold">Kliknij aby wybrać zdjęcie</p>
                    <p className="text-xs text-govMuted mt-2">JPG, PNG (max 10 MB) – zostanie skompresowane do ~100KB</p>
                  </>
                )}
              </label>
            </div>

            {aiAnalysis && (
              <>
                <div className="bg-green-50 border-l-4 border-green-600 p-4">
                  <h4 className="text-sm font-semibold text-green-900 mb-2">✓ AI wypełniło dane automatycznie</h4>
                  <p className="text-sm text-green-800">Sprawdź i popraw jeśli potrzeba, następnie przejdź dalej.</p>
                </div>
              </>
            )}
          </>
        )}

        {/* Common form fields (for both AI and manual) */}
        {(data.inputMode === 'manual' || aiAnalysis) && (
          <>
            <div>
              <label htmlFor="category" className="text-sm font-semibold text-govText block mb-2">
                {data.inputMode === 'ai' ? '3' : '2'}. Kategoria <span className="text-red-600">*</span>
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
              >
                <option value="">Wybierz kategorię</option>
                {STANDARD_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="desc" className="text-sm font-semibold text-govText block mb-2">
                {data.inputMode === 'ai' ? '4' : '3'}. Opis przedmiotu <span className="text-red-600">*</span>
              </label>
              <textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="np. Czarny portfel skórzany, wewnątrz dokumenty..."
                className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-govText block mb-2">
                {data.inputMode === 'ai' ? '5' : '4'}. Lokalizacja znalezienia <span className="text-red-600">*</span>
              </label>
              <LocationPicker value={location} onChange={setLocation} />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="foundDate" className="text-sm font-semibold text-govText block mb-2">
                  {data.inputMode === 'ai' ? '6' : '5'}. Data znalezienia <span className="text-red-600">*</span>
                </label>
                <input
                  id="foundDate"
                  type="date"
                  value={foundDate}
                  onChange={(e) => setFoundDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="receptionDate" className="text-sm font-semibold text-govText block mb-2">
                  {data.inputMode === 'ai' ? '7' : '6'}. Data przyjęcia <span className="text-red-600">*</span>
                </label>
                <input
                  id="receptionDate"
                  type="date"
                  value={receptionDate}
                  onChange={(e) => setReceptionDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="storage" className="text-sm font-semibold text-govText block mb-2">
                  {data.inputMode === 'ai' ? '8' : '7'}. Miejsce przechowywania <span className="text-red-600">*</span>
                  <InfoTooltip message="To pole jest auto-wypełniane na podstawie Twojego profilu urzędnika. Możesz je edytować dla każdej pozycji osobno." />
                </label>
                <input
                  id="storage"
                  type="text"
                  value={storageLocation}
                  onChange={(e) => setStorageLocation(e.target.value)}
                  placeholder="np. Starostwo Powiatowe, pokój 12, szafa A"
                  className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="status" className="text-sm font-semibold text-govText block mb-2">
                  {data.inputMode === 'ai' ? '9' : '8'}. Status przedmiotu <span className="text-red-600">*</span>
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                >
                  <option value="przechowywany">Przechowywany</option>
                  <option value="oddany">Oddany właścicielowi</option>
                  <option value="przekazany_policji">Przekazany policji</option>
                  <option value="zniszczony">Zniszczony</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact" className="text-sm font-semibold text-govText block mb-2">
                  {data.inputMode === 'ai' ? '10' : '9'}. Kontakt do jednostki <span className="text-red-600">*</span>
                  <InfoTooltip message="To pole jest auto-wypełniane na podstawie Twojego profilu urzędnika. Możesz je edytować dla każdej pozycji osobno." />
                </label>
                <input
                  id="contact"
                  type="text"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Wydział Rzeczy Znalezionych, tel. 22 000 00 00, email@urzad.pl"
                  className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="question" className="text-sm font-semibold text-govText block mb-2">
                  {data.inputMode === 'ai' ? '11' : '10'}. Pytanie weryfikacyjne (opcjonalne)
                </label>
                <input
                  id="question"
                  type="text"
                  value={verificationQuestion}
                  onChange={(e) => setVerificationQuestion(e.target.value)}
                  placeholder="np. Jakie dokumenty były w portfelu?"
                  className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                />
              </div>
            </div>
          </>
        )}
      </>

      <div className="flex justify-end pt-6 border-t border-govBorder">
        <button
          onClick={handleSaveForVerification}
          disabled={!canProceed}
          className="px-6 py-2 bg-gov-primary text-white font-semibold hover:bg-gov-primary-dark disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          Weryfikuj <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ============================================
// KROK 2: WERYFIKACJA - Podgląd przed dodaniem
// ============================================
function Step2Verify({
  data,
  addItem,
  onNext,
  onBack,
}: {
  data: RegistryData;
  addItem: (item: RegistryItem) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const tempItem = data.tempItem;

  const handleConfirm = () => {
    if (!tempItem) return;
    
    // Generate proper ID and add to list
    const finalItem: RegistryItem = {
      ...tempItem,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    
    addItem(finalItem);
    onNext();
  };

  if (!tempItem) {
    return (
      <div>
        <p className="text-red-600">Brak danych do weryfikacji.</p>
        <button onClick={onBack} className="mt-4 px-6 py-2 border-2 border-govBorder text-govText">
          Wróć
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-gov-primary p-4">
        <p className="text-sm text-govText">
          <strong>Sprawdź poprawność danych</strong> przed dodaniem do listy roboczej.
        </p>
      </div>

      {/* Preview Card */}
      <div className="border-2 border-govBorder p-6">
        {tempItem.photoObjectUrl && (
          <div className="mb-4">
            <img src={tempItem.photoObjectUrl} alt="Podgląd" className="w-full max-w-md h-64 object-cover border border-govBorder" />
            {tempItem.compressedSize && (
              <p className="text-xs text-govMuted mt-2">
                Rozmiar: {formatFileSize(tempItem.compressedSize)} ({tempItem.width}×{tempItem.height}px)
              </p>
            )}
          </div>
        )}

        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-govMuted font-semibold mb-1">Jednostka:</dt>
            <dd className="text-govText">{data.jstUnit?.name}, {data.jstUnit?.county}</dd>
          </div>
          <div>
            <dt className="text-govMuted font-semibold mb-1">Kategoria:</dt>
            <dd className="text-govText">{tempItem.category}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-govMuted font-semibold mb-1">Opis:</dt>
            <dd className="text-govText">{tempItem.description}</dd>
          </div>
          <div>
            <dt className="text-govMuted font-semibold mb-1">Data znalezienia:</dt>
            <dd className="text-govText">{tempItem.foundDate}</dd>
          </div>
          <div>
            <dt className="text-govMuted font-semibold mb-1">Data przyjęcia:</dt>
            <dd className="text-govText">{tempItem.receptionDate}</dd>
          </div>
          <div>
            <dt className="text-govMuted font-semibold mb-1">Lokalizacja:</dt>
            <dd className="text-govText">{tempItem.location.address || `${tempItem.location.lat.toFixed(4)}, ${tempItem.location.lng.toFixed(4)}`}</dd>
          </div>
          <div>
            <dt className="text-govMuted font-semibold mb-1">Miejsce przechowywania:</dt>
            <dd className="text-govText">{tempItem.storageLocation}</dd>
          </div>
          <div>
            <dt className="text-govMuted font-semibold mb-1">Status:</dt>
            <dd className="text-govText">{tempItem.status}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-govMuted font-semibold mb-1">Kontakt:</dt>
            <dd className="text-govText">{tempItem.contactInfo}</dd>
          </div>
          {tempItem.verificationQuestion && (
            <div className="col-span-2">
              <dt className="text-govMuted font-semibold mb-1">Pytanie weryfikacyjne:</dt>
              <dd className="text-govText">{tempItem.verificationQuestion}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="flex justify-between pt-6 border-t border-govBorder">
        <button
          onClick={onBack}
          className="px-6 py-2 border-2 border-govBorder text-govText hover:bg-govBgSection flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          <ArrowLeft className="w-4 h-4" /> Edytuj
        </button>
        <button
          onClick={handleConfirm}
          className="px-8 py-3 bg-green-700 text-white font-semibold hover:bg-green-800 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-green-700"
        >
          <Check className="w-5 h-5" /> Dodaj do listy roboczej
        </button>
      </div>
    </div>
  );
}

// ============================================
// KROK 3: LISTA ROBOCZA - Przegląd wszystkich
// ============================================
function Step3WorkList({
  data,
  removeItem,
  updateItem,
  onNext,
  onAddAnother,
}: {
  data: RegistryData;
  removeItem: (id: string) => void;
  updateItem: (id: string, updates: Partial<RegistryItem>) => void;
  onNext: () => void;
  onAddAnother: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingItem = editingId ? data.items.find(i => i.id === editingId) : null;

  return (
    <div className="space-y-6">
      {/* Edycja modalna */}
      {editingItem ? (
        <EditItemModal
          item={editingItem}
          jstUnit={data.jstUnit}
          onSave={(updates) => {
            updateItem(editingItem.id, updates);
            setEditingId(null);
          }}
          onCancel={() => setEditingId(null)}
        />
      ) : null}

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-govText">
            Lista robocza: {data.items.length} {data.items.length === 1 ? 'pozycja' : 'pozycji'}
          </h3>
          <p className="text-sm text-govMuted mt-1">Możesz dodać więcej pozycji, edytować lub usunąć.</p>
        </div>
        <button
          onClick={onAddAnother}
          className="px-4 py-2 border-2 border-gov-primary text-gov-primary font-semibold hover:bg-blue-50 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          <Plus className="w-4 h-4" /> Dodaj kolejną
        </button>
      </div>

      {data.items.length === 0 ? (
        <div className="border-2 border-dashed border-govBorder p-8 text-center">
          <p className="text-govMuted">Lista pusta. Dodaj pierwszą pozycję.</p>
          <button onClick={onAddAnother} className="mt-4 px-6 py-2 bg-gov-primary text-white font-semibold">
            Dodaj pozycję
          </button>
        </div>
      ) : (
        <div className="border border-govBorder overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead className="bg-govBgSection border-b border-govBorder">
              <tr>
                <th className="px-4 py-3 text-left text-govText font-semibold">Zdjęcie</th>
                <th className="px-4 py-3 text-left text-govText font-semibold">Kategoria</th>
                <th className="px-4 py-3 text-left text-govText font-semibold">Opis</th>
                <th className="px-4 py-3 text-left text-govText font-semibold">Data</th>
                <th className="px-4 py-3 text-left text-govText font-semibold">Status</th>
                <th className="px-4 py-3 text-center text-govText font-semibold">Akcje</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr 
                  key={item.id} 
                  className="border-b border-govBorder last:border-b-0 hover:bg-govBgSection"
                >
                  <td className="px-4 py-3">
                    {(item.photoObjectUrl || item.photoUrl) ? (
                      <img src={item.photoObjectUrl || item.photoUrl} alt="" className="w-16 h-16 object-cover border border-govBorder" />
                    ) : (
                      <div className="w-16 h-16 bg-govBgSection border border-govBorder flex items-center justify-center">
                        <FileText className="w-6 h-6 text-govMuted" />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-govText">{item.category}</td>
                  <td className="px-4 py-3 text-govMuted max-w-xs truncate">{item.description}</td>
                  <td className="px-4 py-3 text-govMuted">{item.foundDate}</td>
                  <td className="px-4 py-3 text-govMuted">{item.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setEditingId(item.id)}
                        className="text-gov-primary hover:text-gov-primary-dark focus:outline-none"
                        aria-label="Edytuj pozycję"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(item.id);
                        }}
                        className="text-red-600 hover:text-red-800 focus:outline-none"
                        aria-label="Usuń pozycję"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.items.length > 0 && (
        <div className="bg-green-50 border-l-4 border-green-600 p-4">
          <Check className="w-5 h-5 text-green-700 inline mr-2" />
          <span className="text-sm text-green-900 font-semibold">
            Lista gotowa do eksportu ({data.items.length} {data.items.length === 1 ? 'pozycja' : 'pozycji'})
          </span>
        </div>
      )}

      <div className="flex justify-between pt-6 border-t border-govBorder">
        <button
          onClick={onAddAnother}
          className="px-6 py-2 border-2 border-govBorder text-govText hover:bg-govBgSection flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          <ArrowLeft className="w-4 h-4" /> Dodaj kolejną
        </button>
        <button
          onClick={onNext}
          disabled={data.items.length === 0}
          className="px-8 py-3 bg-gov-primary text-white font-semibold hover:bg-gov-primary-dark disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          Eksportuj <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

// ============================================
// KROK 4: EKSPORT - CSV/JSON (17 pól)
// ============================================
function Step4Export({ data, onBack }: { data: RegistryData; onBack: () => void }) {
  const handleExportCSV = () => {
    // Wzorcowy schemat 17 pól dla dane.gov.pl
    const headers = [
      'id',
      'jednostka_nazwa',
      'jednostka_gmina',
      'jednostka_powiat',
      'jednostka_wojewodztwo',
      'data_znalezienia',
      'data_przyjecia',
      'kategoria',
      'opis',
      'lokalizacja_opis',
      'lokalizacja_gps_lat',
      'lokalizacja_gps_lng',
      'miejsce_przechowywania',
      'kontakt_jednostki',
      'pytanie_weryfikacyjne',
      'status_przedmiotu',
      'photo_url',
    ].join(',') + '\n';

    const rows = data.items.map(item => {
      const jednostkaNazwa = `${data.jstUnit?.name} - Wydział Rzeczy Znalezionych`;
      const escape = (str: string) => `"${str.replace(/"/g, '""')}"`;
      
      return [
        escape(item.id),
        escape(jednostkaNazwa),
        escape(data.jstUnit?.name || ''),
        escape(data.jstUnit?.county || ''),
        escape(data.jstUnit?.voivodeship || ''),
        escape(item.foundDate),
        escape(item.receptionDate),
        escape(item.category),
        escape(item.description),
        escape(item.location.address || ''),
        item.location.lat.toFixed(6),
        item.location.lng.toFixed(6),
        escape(item.storageLocation),
        escape(item.contactInfo),
        escape(item.verificationQuestion || ''),
        escape(item.status),
        escape(item.photoUrl || ''),
      ].join(',');
    }).join('\n');

    const csv = headers + rows;
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }); // UTF-8 BOM
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `rzeczy_znalezione_${data.jstUnit?.name}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const json = {
      metadata: {
        dataset_title: `Rejestr rzeczy znalezionych - ${data.jstUnit?.name}`,
        publisher: data.jstUnit?.name || '',
        publication_date: new Date().toISOString().split('T')[0],
        update_frequency: 'daily',
        licence: 'CC BY 4.0',
        format_version: '1.0',
        total_records: data.items.length,
      },
      items: data.items.map(item => ({
        id: item.id,
        jednostka_nazwa: `${data.jstUnit?.name} - Wydział Rzeczy Znalezionych`,
        jednostka_gmina: data.jstUnit?.name,
        jednostka_powiat: data.jstUnit?.county,
        jednostka_wojewodztwo: data.jstUnit?.voivodeship,
        data_znalezienia: item.foundDate,
        data_przyjecia: item.receptionDate,
        kategoria: item.category,
        opis: item.description,
        lokalizacja_opis: item.location.address || '',
        lokalizacja_gps_lat: item.location.lat,
        lokalizacja_gps_lng: item.location.lng,
        miejsce_przechowywania: item.storageLocation,
        kontakt_jednostki: item.contactInfo,
        pytanie_weryfikacyjne: item.verificationQuestion || '',
        status_przedmiotu: item.status,
        photo_url: item.photoUrl || '',
      })),
    };

    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `rzeczy_znalezione_${data.jstUnit?.name}_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border-l-4 border-green-600 p-4">
        <h3 className="text-base font-semibold text-green-900 mb-2">✓ Dane gotowe do publikacji</h3>
        <p className="text-sm text-green-800">
          Pobierz plik w standardowym formacie 17-polowym, gotowy do wgrania jako zasób na{' '}
          <a href="https://dane.gov.pl" className="underline font-semibold" target="_blank" rel="noopener noreferrer">
            dane.gov.pl
          </a>
        </p>
      </div>

      <div className="border border-govBorder">
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-govBorder">
              <td className="py-3 px-4 text-govMuted font-semibold">Liczba pozycji:</td>
              <td className="py-3 px-4 text-right text-govText font-semibold">{data.items.length}</td>
            </tr>
            <tr className="border-b border-govBorder">
              <td className="py-3 px-4 text-govMuted font-semibold">Jednostka:</td>
              <td className="py-3 px-4 text-right text-govText">{data.jstUnit?.name}, {data.jstUnit?.county}</td>
            </tr>
            <tr className="border-b border-govBorder">
              <td className="py-3 px-4 text-govMuted font-semibold">Województwo:</td>
              <td className="py-3 px-4 text-right text-govText">woj. {data.jstUnit?.voivodeship}</td>
            </tr>
            <tr className="border-b border-govBorder">
              <td className="py-3 px-4 text-govMuted font-semibold">Format:</td>
              <td className="py-3 px-4 text-right text-govText">CSV + JSON (UTF-8)</td>
            </tr>
            <tr className="border-b border-govBorder">
              <td className="py-3 px-4 text-govMuted font-semibold">Schemat:</td>
              <td className="py-3 px-4 text-right text-govText">17 pól (standard dane.gov.pl)</td>
            </tr>
            <tr>
              <td className="py-3 px-4 text-govMuted font-semibold">Licencja:</td>
              <td className="py-3 px-4 text-right text-govText">CC BY 4.0</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <button
          onClick={handleExportCSV}
          className="p-6 border-2 border-gov-primary bg-blue-50 hover:bg-blue-100 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          <FileSpreadsheet className="w-8 h-8 text-gov-primary mb-3" />
          <div className="font-semibold text-govText mb-1">Pobierz CSV</div>
          <div className="text-sm text-govMuted">
            Standardowy format tabelaryczny, 17 kolumn, UTF-8 z BOM
          </div>
        </button>
        <button
          onClick={handleExportJSON}
          className="p-6 border-2 border-gov-primary bg-blue-50 hover:bg-blue-100 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          <Download className="w-8 h-8 text-gov-primary mb-3" />
          <div className="font-semibold text-govText mb-1">Pobierz JSON</div>
          <div className="text-sm text-govMuted">
            Format maszynowy z metadanymi, schema-ready
          </div>
        </button>
      </div>

      <div className="bg-blue-50 border border-gov-primary p-4">
        <div className="flex items-center gap-2 mb-3">
          <ListChecks className="w-5 h-5 text-gov-primary" />
          <h4 className="text-sm font-semibold text-govText">Kolejne kroki:</h4>
        </div>
        <ol className="text-sm text-govMuted space-y-1 list-decimal list-inside">
          <li>Zaloguj się na <strong>dane.gov.pl</strong></li>
          <li>Utwórz nowy zbiór danych lub edytuj istniejący</li>
          <li>Dodaj pobrany plik jako zasób</li>
          <li>Opublikuj - gotowe!</li>
        </ol>
      </div>

      <div className="flex justify-between pt-6 border-t border-govBorder">
        <button
          onClick={onBack}
          className="px-6 py-2 border-2 border-govBorder text-govText hover:bg-govBgSection flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
        >
          <ArrowLeft className="w-4 h-4" /> Wróć do listy
        </button>
        <div className="flex gap-3">
          <button
            onClick={handleExportCSV}
            className="px-6 py-2 bg-green-700 text-white font-semibold hover:bg-green-800 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-green-700"
          >
            <Download className="w-4 h-4" /> CSV
          </button>
          <button
            onClick={handleExportJSON}
            className="px-6 py-2 bg-gov-primary text-white font-semibold hover:bg-gov-primary-dark flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gov-primary"
          >
            <Download className="w-4 h-4" /> JSON
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MODAL EDYCJI POZYCJI
// ============================================
function EditItemModal({
  item,
  jstUnit,
  onSave,
  onCancel,
}: {
  item: RegistryItem;
  jstUnit: JSTUnit | null;
  onSave: (updates: Partial<RegistryItem>) => void;
  onCancel: () => void;
}) {
  const [category, setCategory] = useState(item.category);
  const [description, setDescription] = useState(item.description);
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(item.location);
  const [foundDate, setFoundDate] = useState(item.foundDate);
  const [receptionDate, setReceptionDate] = useState(item.receptionDate);
  const [storageLocation, setStorageLocation] = useState(item.storageLocation);
  const [status, setStatus] = useState(item.status);
  const [contactInfo, setContactInfo] = useState(item.contactInfo);
  const [verificationQuestion, setVerificationQuestion] = useState(item.verificationQuestion || '');

  const handleSave = () => {
    const updates: Partial<RegistryItem> = {
      category,
      description,
      location: location!,
      foundDate,
      receptionDate,
      storageLocation,
      status,
      contactInfo,
      verificationQuestion,
    };
    onSave(updates);
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div className="bg-white border-2 border-govBorder max-w-2xl w-full max-h-[90vh] overflow-y-auto modal-scroll" onClick={(e) => e.stopPropagation()}>
        <div className="border-b-2 border-govBorder px-6 py-4 bg-govBgSection flex items-center justify-between">
          <h3 className="text-lg font-semibold text-govText">Edytuj pozycję</h3>
          <button 
            onClick={onCancel}
            className="text-govMuted hover:text-govText focus:outline-none"
            aria-label="Zamknij"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-6 space-y-6">
          {/* Formularz danych */}
          <>
            {/* Zdjęcie przedmiotu */}
            <div>
              <label className="text-sm font-semibold text-govText block mb-3">
                2. Zdjęcie przedmiotu
              </label>
              {(item.photoObjectUrl || item.photoUrl) ? (
                <div className="border-2 border-dashed border-govBorder p-6 bg-govBgSection">
                  <div className="flex flex-col items-center">
                    <img 
                      src={item.photoObjectUrl || item.photoUrl} 
                      alt="Preview" 
                      className="w-40 h-40 object-cover border border-govBorder mb-3"
                      onError={(e) => {
                        console.error('Failed to load image:', item.photoObjectUrl, item.photoUrl);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    {item.compressedSize && item.width && item.height && (
                      <div className="text-sm text-govMuted">
                        Rozmiar: {formatFileSize(item.compressedSize)} ({item.width}×{item.height}px)
                      </div>
                    )}
                    {item.aiData && (
                      <div className="text-sm text-green-700 font-semibold mt-2">
                        <Check className="w-5 h-5 inline mr-1" />
                        Rozpoznano: {item.aiData.item_type}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-govBorder p-6 bg-govBgSection text-center">
                  <FileText className="w-12 h-12 text-govMuted mx-auto mb-2" />
                  <p className="text-sm text-govMuted">Brak zdjęcia</p>
                </div>
              )}
            </div>

            {item.aiData && (
              <div className="bg-green-50 border-l-4 border-green-600 p-4">
                <h4 className="text-sm font-semibold text-green-900 mb-2">✓ AI wypełniło dane automatycznie</h4>
                <p className="text-sm text-green-800">Sprawdź i popraw jeśli potrzeba, następnie przejdź dalej.</p>
              </div>
            )}

            {/* Common form fields (for both AI and manual) */}
            {(item.aiData || !item.photoObjectUrl) && (
              <>
                <div>
                  <label htmlFor="category" className="text-sm font-semibold text-govText block mb-2">
                    {item.aiData ? '3' : '2'}. Kategoria <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                  >
                    <option value="">Wybierz kategorię</option>
                    {STANDARD_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="desc" className="text-sm font-semibold text-govText block mb-2">
                    {item.aiData ? '4' : '3'}. Opis przedmiotu <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    placeholder="np. Czarny portfel skórzany, wewnątrz dokumenty..."
                    className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-govText block mb-2">
                    {item.aiData ? '5' : '4'}. Lokalizacja znalezienia <span className="text-red-600">*</span>
                  </label>
                  <LocationPicker value={location} onChange={setLocation} />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="foundDate" className="text-sm font-semibold text-govText block mb-2">
                      {item.aiData ? '6' : '5'}. Data znalezienia <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="foundDate"
                      type="date"
                      value={foundDate}
                      onChange={(e) => setFoundDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="receptionDate" className="text-sm font-semibold text-govText block mb-2">
                      {item.aiData ? '7' : '6'}. Data przyjęcia <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="receptionDate"
                      type="date"
                      value={receptionDate}
                      onChange={(e) => setReceptionDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="storage" className="text-sm font-semibold text-govText block mb-2">
                      {item.aiData ? '8' : '7'}. Miejsce przechowywania <span className="text-red-600">*</span>
                      <InfoTooltip message="To pole jest auto-wypełniane na podstawie Twojego profilu urzędnika. Możesz je edytować dla każdej pozycji osobno." />
                    </label>
                    <input
                      id="storage"
                      type="text"
                      value={storageLocation}
                      onChange={(e) => setStorageLocation(e.target.value)}
                      placeholder="np. Starostwo Powiatowe, pokój 12, szafa A"
                      className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="status" className="text-sm font-semibold text-govText block mb-2">
                      {item.aiData ? '9' : '8'}. Status przedmiotu <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                    >
                      <option value="przechowywany">Przechowywany</option>
                      <option value="oddany">Oddany właścicielowi</option>
                      <option value="przekazany_policji">Przekazany policji</option>
                      <option value="zniszczony">Zniszczony</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact" className="text-sm font-semibold text-govText block mb-2">
                      {item.aiData ? '10' : '9'}. Kontakt do jednostki <span className="text-red-600">*</span>
                      <InfoTooltip message="To pole jest auto-wypełniane na podstawie Twojego profilu urzędnika. Możesz je edytować dla każdej pozycji osobno." />
                    </label>
                    <input
                      id="contact"
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Wydział Rzeczy Znalezionych, tel. 22 000 00 00, email@urzad.pl"
                      className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="question" className="text-sm font-semibold text-govText block mb-2">
                      {item.aiData ? '11' : '10'}. Pytanie weryfikacyjne (opcjonalne)
                    </label>
                    <input
                      id="question"
                      type="text"
                      value={verificationQuestion}
                      onChange={(e) => setVerificationQuestion(e.target.value)}
                      placeholder="np. Jakie dokumenty były w portfelu?"
                      className="w-full px-4 py-2 border border-govBorder text-sm focus:ring-2 focus:ring-gov-primary focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}
          </>
        </div>
        <div className="border-t border-govBorder px-6 py-4 bg-govBgSection flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-6 py-2 border-2 border-govBorder text-govText hover:bg-govBgSection focus:outline-none focus:ring-2 focus:ring-gov-primary"
          >
            Anuluj
          </button>
          <button
            onClick={handleSave}
            className="px-8 py-3 bg-green-700 text-white font-semibold hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-700"
          >
            Zapisz zmiany
          </button>
        </div>
      </div>
    </div>
  );
}