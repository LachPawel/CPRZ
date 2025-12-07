// Parser CSV z mapowaniem kolumn dla importu z różnych formatów JST
import Papa from 'papaparse';
import { mapToStandardCategory } from './categoryMapping';

export interface ParsedCSVItem {
  kategoria: string;
  opis: string;
  data_znalezienia: string;
  lokalizacja_opis: string;
  lokalizacja_gps_lat?: number;
  lokalizacja_gps_lng?: number;
  miejsce_przechowywania: string;
  kontakt_jednostki: string;
  pytanie_weryfikacyjne?: string;
  status: string;
  photo_url?: string;
}

export interface CSVParseResult {
  success: boolean;
  items: ParsedCSVItem[];
  totalRows: number;
  parsedRows: number;
  errors: Array<{ row: number; message: string }>;
}

// Mapowanie różnych nazw kolumn na standardowe pola
const COLUMN_MAPPINGS: Record<string, string[]> = {
  kategoria: ['kategoria', 'typ', 'rodzaj', 'type', 'category', 'przedmiot'],
  opis: ['opis', 'description', 'szczegoly', 'szczegóły', 'nazwa', 'name'],
  data_znalezienia: ['data_znalezienia', 'data', 'date', 'found_date', 'kiedy', 'data znalezienia'],
  lokalizacja_opis: ['lokalizacja_opis', 'lokalizacja', 'miejsce', 'location', 'gdzie', 'adres', 'address'],
  lokalizacja_gps_lat: ['lokalizacja_gps_lat', 'lat', 'latitude', 'szer_geo', 'szerokość'],
  lokalizacja_gps_lng: ['lokalizacja_gps_lng', 'lng', 'lon', 'longitude', 'dlug_geo', 'długość'],
  miejsce_przechowywania: ['miejsce_przechowywania', 'magazyn', 'storage', 'przechowywanie', 'gdzie_jest'],
  kontakt_jednostki: ['kontakt_jednostki', 'kontakt', 'contact', 'telefon', 'email', 'dane_kontaktowe'],
  pytanie_weryfikacyjne: ['pytanie_weryfikacyjne', 'pytanie', 'verification', 'weryfikacja'],
  status: ['status', 'stan', 'state'],
  photo_url: ['photo_url', 'zdjecie', 'zdjęcie', 'photo', 'image', 'url'],
};

/**
 * Normalizuje nazwę kolumny (lowercase, bez znaków specjalnych)
 */
function normalizeColumnName(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_');
}

/**
 * Mapuje nazwę kolumny z CSV na standardowe pole
 */
function mapColumnName(csvColumn: string): string | null {
  const normalized = normalizeColumnName(csvColumn);
  
  for (const [standardField, variants] of Object.entries(COLUMN_MAPPINGS)) {
    if (variants.some(v => normalizeColumnName(v) === normalized)) {
      return standardField;
    }
  }
  
  return null;
}

/**
 * Normalizuje datę z różnych formatów do YYYY-MM-DD
 */
function normalizeDate(dateStr: string): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  
  // DD.MM.YYYY → YYYY-MM-DD
  const ddmmyyyy = dateStr.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (ddmmyyyy) {
    const [_, day, month, year] = ddmmyyyy;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  
  // DD-MM-YYYY → YYYY-MM-DD
  const ddmmyyyy2 = dateStr.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (ddmmyyyy2) {
    const [_, day, month, year] = ddmmyyyy2;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  
  // YYYY-MM-DD (już poprawny format)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  
  // Próba parsowania jako Date
  try {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
  } catch (e) {
    // ignore
  }
  
  // Fallback - dzisiejsza data
  return new Date().toISOString().split('T')[0];
}

/**
 * Parsuje współrzędne GPS
 */
function parseCoordinate(value: string | number | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  
  const num = typeof value === 'string' ? parseFloat(value.replace(',', '.')) : value;
  return isNaN(num) ? undefined : num;
}

/**
 * Parsuje plik CSV i mapuje na standardowy format
 */
export async function parseCSVFile(file: File): Promise<CSVParseResult> {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: 'UTF-8',
      complete: (results) => {
        const errors: Array<{ row: number; message: string }> = [];
        const items: ParsedCSVItem[] = [];
        
        // Mapowanie nagłówków
        const headers = results.meta.fields || [];
        const columnMap = new Map<string, string>();
        
        headers.forEach(csvHeader => {
          const standardField = mapColumnName(csvHeader);
          if (standardField) {
            columnMap.set(csvHeader, standardField);
          }
        });
        
        // Przetwarzanie wierszy
        results.data.forEach((row: any, index: number) => {
          try {
            // Mapowanie kolumn
            const mapped: Record<string, any> = {};
            Object.entries(row).forEach(([csvColumn, value]) => {
              const standardField = columnMap.get(csvColumn);
              if (standardField && value) {
                mapped[standardField] = value;
              }
            });
            
            // Walidacja wymaganych pól
            if (!mapped.opis || !mapped.data_znalezienia) {
              errors.push({
                row: index + 1,
                message: 'Brak wymaganego pola: opis lub data znalezienia',
              });
              return;
            }
            
            // Tworzenie pozycji
            const item: ParsedCSVItem = {
              kategoria: mapToStandardCategory(mapped.kategoria || ''),
              opis: String(mapped.opis).trim(),
              data_znalezienia: normalizeDate(mapped.data_znalezienia),
              lokalizacja_opis: mapped.lokalizacja_opis || '',
              lokalizacja_gps_lat: parseCoordinate(mapped.lokalizacja_gps_lat),
              lokalizacja_gps_lng: parseCoordinate(mapped.lokalizacja_gps_lng),
              miejsce_przechowywania: mapped.miejsce_przechowywania || '',
              kontakt_jednostki: mapped.kontakt_jednostki || '',
              pytanie_weryfikacyjne: mapped.pytanie_weryfikacyjne || undefined,
              status: mapped.status || 'przechowywany',
              photo_url: mapped.photo_url || undefined,
            };
            
            items.push(item);
          } catch (error) {
            errors.push({
              row: index + 1,
              message: error instanceof Error ? error.message : 'Nieznany błąd',
            });
          }
        });
        
        resolve({
          success: errors.length === 0,
          items,
          totalRows: results.data.length,
          parsedRows: items.length,
          errors,
        });
      },
      error: (error) => {
        resolve({
          success: false,
          items: [],
          totalRows: 0,
          parsedRows: 0,
          errors: [{ row: 0, message: error.message }],
        });
      },
    });
  });
}

/**
 * Generuje przykładowy szablon CSV do pobrania
 */
export function generateCSVTemplate(): string {
  const headers = [
    'kategoria',
    'opis',
    'data_znalezienia',
    'lokalizacja_opis',
    'lokalizacja_gps_lat',
    'lokalizacja_gps_lng',
    'miejsce_przechowywania',
    'kontakt_jednostki',
    'pytanie_weryfikacyjne',
    'status',
  ].join(',');
  
  const example = [
    'Dokumenty i środki płatnicze',
    '"Brązowy portfel męski marki Wittchen z kilkoma kartami"',
    '2025-12-06',
    '"Przystanek autobusowy, ul. Marszałkowska 10"',
    '52.2297',
    '21.0122',
    '"Starostwo Powiatowe, pokój 12, szafa A"',
    '"Wydział Rzeczy Znalezionych, tel. 22 000 00 00"',
    '"Ile kart płatniczych znajduje się w portfelu?"',
    'przechowywany',
  ].join(',');
  
  // BOM dla poprawnego wyświetlania w Excel
  return '\ufeff' + headers + '\n' + example;
}

/**
 * Pobiera szablon CSV jako plik
 */
export function downloadCSVTemplate(): void {
  const csv = generateCSVTemplate();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'wzorcowy_szablon_rzeczy_znalezione.csv';
  link.click();
}
