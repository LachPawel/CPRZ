import { useState, useCallback, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import { parseCSVFile, ParsedCSVItem, downloadCSVTemplate } from '../utils/csvParser';
import { JSTUnit } from '../data/jst';
import { RegistryItem } from './OfficialWizard';

interface Props {
  unit: JSTUnit;
  onImported: (items: RegistryItem[]) => void;
}

export function CSVImport({ unit, onImported }: Props) {
  const [status, setStatus] = useState<'idle' | 'parsing' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<{
    totalRows: number;
    parsedRows: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);
  const [preview, setPreview] = useState<ParsedCSVItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      setStatus('error');
      setResult({
        totalRows: 0,
        parsedRows: 0,
        errors: [{ row: 0, message: 'Nieprawidłowy format pliku. Wybierz plik CSV lub XLSX.' }],
      });
      return;
    }

    setStatus('parsing');
    setResult(null);

    try {
      const parseResult = await parseCSVFile(file);
      
      setResult({
        totalRows: parseResult.totalRows,
        parsedRows: parseResult.parsedRows,
        errors: parseResult.errors,
      });

      if (parseResult.items.length > 0) {
        setPreview(parseResult.items.slice(0, 5)); // Pokaż pierwsze 5 pozycji
        setStatus('done');
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
      setResult({
        totalRows: 0,
        parsedRows: 0,
        errors: [{ row: 0, message: error instanceof Error ? error.message : 'Nieznany błąd' }],
      });
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleImport = useCallback(() => {
    if (!preview.length) return;

    // Konwertuj ParsedCSVItem[] na RegistryItem[]
    const registryItems: RegistryItem[] = preview.map((item, index) => ({
      id: `csv-${Date.now()}-${index}`,
      category: item.kategoria,
      description: item.opis,
      location: {
        lat: item.lokalizacja_gps_lat || 52.2297, // Fallback na Warszawę
        lng: item.lokalizacja_gps_lng || 21.0122,
        address: item.lokalizacja_opis,
      },
      foundDate: item.data_znalezienia,
      storageLocation: item.miejsce_przechowywania,
      status: item.status,
      contactInfo: item.kontakt_jednostki,
      verificationQuestion: item.pytanie_weryfikacyjne,
      photoUrl: item.photo_url,
    }));

    onImported(registryItems);
  }, [preview, onImported]);

  return (
    <div className="space-y-6">
      {/* Przycisk pobierania szablonu */}
      <div className="flex items-center justify-between p-4 bg-govBgSection border border-govBorder rounded">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="w-5 h-5 text-gov-primary" />
          <div>
            <div className="text-sm font-medium text-govText">Wzorcowy szablon CSV</div>
            <div className="text-xs text-govMuted">Pobierz przykładowy plik z poprawnymi nagłówkami</div>
          </div>
        </div>
        <button
          onClick={() => downloadCSVTemplate()}
          className="px-4 py-2 text-sm border border-govBorder rounded hover:bg-white transition flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Pobierz szablon
        </button>
      </div>

      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition ${
          status === 'idle'
            ? 'border-govBorder hover:border-gov-primary cursor-pointer'
            : 'border-gov-primary bg-gov-primaryLight'
        }`}
      >
        {status === 'idle' && (
          <>
            <Upload className="w-12 h-12 mx-auto text-govMuted mb-3" />
            <p className="text-govText font-medium mb-1">
              Przeciągnij plik CSV lub kliknij aby wybrać
            </p>
            <p className="text-sm text-govMuted">
              Format: CSV lub XLSX (max 10 MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </>
        )}

        {status === 'parsing' && (
          <div className="flex flex-col items-center gap-2">
            <div className="animate-spin w-8 h-8 border-4 border-gov-primary border-t-transparent rounded-full" />
            <p className="text-gov-primary font-medium">Parsowanie pliku...</p>
          </div>
        )}

        {status === 'done' && result && (
          <div className="text-left">
            <div className="flex items-start gap-3 mb-4">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <p className="font-medium text-govText">Plik wczytany pomyślnie!</p>
                <p className="text-sm text-govMuted mt-1">
                  Zaimportowano <strong>{result.parsedRows}</strong> z {result.totalRows} pozycji
                </p>
                {result.errors.length > 0 && (
                  <p className="text-sm text-orange-600 mt-1">
                    {result.errors.length} pozycji pominięto z powodu błędów
                  </p>
                )}
              </div>
            </div>

            {/* Podgląd pierwszych 5 */}
            {preview.length > 0 && (
              <div className="mt-4 border border-govBorder rounded overflow-hidden">
                <div className="bg-govBgSection px-3 py-2 text-sm font-medium text-govText border-b border-govBorder">
                  Podgląd (pierwsze {Math.min(5, preview.length)} pozycji):
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {preview.map((item, index) => (
                    <div key={index} className="px-3 py-2 border-b border-govBorder last:border-b-0 text-sm">
                      <div className="font-medium text-govText truncate">{item.kategoria}</div>
                      <div className="text-govMuted text-xs truncate">{item.opis}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleImport}
              className="mt-4 w-full px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800 transition font-medium"
            >
              Importuj {result.parsedRows} {result.parsedRows === 1 ? 'pozycję' : 'pozycji'}
            </button>
          </div>
        )}

        {status === 'error' && result && (
          <div className="text-left">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <p className="font-medium text-govText">Błąd podczas importu</p>
                <div className="mt-2 space-y-1">
                  {result.errors.map((error, index) => (
                    <p key={index} className="text-sm text-red-600">
                      {error.row > 0 ? `Wiersz ${error.row}: ` : ''}{error.message}
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setStatus('idle');
                setResult(null);
                setPreview([]);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="mt-4 w-full px-4 py-2 border border-govBorder rounded hover:bg-white transition"
            >
              Spróbuj ponownie
            </button>
          </div>
        )}
      </div>

      {/* Info o mapowaniu */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded text-sm">
        <h4 className="font-semibold text-govText mb-2">ℹ️ System automatycznie:</h4>
        <ul className="space-y-1 text-govMuted list-disc list-inside">
          <li>Rozpoznaje różne nazwy kolumn (np. "typ" → "kategoria")</li>
          <li>Mapuje kategorie na 7 standardowych (np. "portfel" → "Dokumenty i środki płatnicze")</li>
          <li>Normalizuje daty (DD.MM.YYYY → YYYY-MM-DD)</li>
          <li>Waliduje wymagane pola (opis, data znalezienia)</li>
        </ul>
      </div>
    </div>
  );
}
