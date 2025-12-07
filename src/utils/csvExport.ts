// Generator CSV/JSON dla dane.gov.pl zgodnie ze wzorcowym schematem (17 pól)

import { JSTUnit } from '../data/jst';
import { RegistryItem } from '../components/OfficialWizard';

/**
 * Generuje CSV zgodnie ze wzorcowym schematem (17 pól)
 */
export function generateCSV(items: RegistryItem[], unit: JSTUnit): string {
  // Nagłówki (17 pól)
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
  ].join(',');
  
  // Wiersze
  const rows = items.map((item, index) => {
    const jednostkaNazwa = `${unit.name} – Wydział Rzeczy Znalezionych`;
    const dataPrzyjecia = item.foundDate; // Zakładamy że data znalezienia = data przyjęcia
    const lat = item.location?.lat?.toFixed(6) || '';
    const lng = item.location?.lng?.toFixed(6) || '';
    const photoUrl = item.photoUrl || '';
    const locationDesc = item.location?.address || '';
    
    // Escapowanie wartości CSV (dodaj cudzysłowy jeśli zawiera przecinek/cudzysłów/newline)
    const escape = (value: string): string => {
      if (!value) return '';
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    };
    
    return [
      index + 1,
      escape(jednostkaNazwa),
      escape(unit.name),
      escape(unit.county),
      escape(unit.voivodeship),
      item.foundDate,
      dataPrzyjecia,
      escape(item.category),
      escape(item.description),
      escape(locationDesc),
      lat,
      lng,
      escape(item.storageLocation),
      escape(item.contactInfo),
      escape(item.verificationQuestion || ''),
      escape(item.status),
      escape(photoUrl),
    ].join(',');
  }).join('\n');
  
  // BOM dla poprawnego wyświetlania polskich znaków w Excel
  return '\ufeff' + headers + '\n' + rows;
}

/**
 * Generuje JSON zgodnie ze wzorcowym schematem
 */
export function generateJSON(items: RegistryItem[], unit: JSTUnit): string {
  const json = {
    dataset: {
      title: `Rejestr rzeczy znalezionych – ${unit.name}`,
      publisher: `${unit.name}, ${unit.county}`,
      update_frequency: 'daily',
      licence: 'CC BY 4.0',
      created_at: new Date().toISOString(),
      voivodeship: unit.voivodeship,
      county: unit.county,
      municipality: unit.name,
    },
    schema: {
      version: '1.0',
      fields: [
        { name: 'id', type: 'integer', description: 'Unikalny identyfikator pozycji' },
        { name: 'jednostka_nazwa', type: 'string', description: 'Pełna nazwa jednostki' },
        { name: 'jednostka_gmina', type: 'string', description: 'Nazwa gminy/miasta' },
        { name: 'jednostka_powiat', type: 'string', description: 'Nazwa powiatu' },
        { name: 'jednostka_wojewodztwo', type: 'string', description: 'Nazwa województwa' },
        { name: 'data_znalezienia', type: 'date', description: 'Data znalezienia (YYYY-MM-DD)' },
        { name: 'data_przyjecia', type: 'date', description: 'Data przyjęcia do rejestru (YYYY-MM-DD)' },
        { name: 'kategoria', type: 'string', description: 'Standardowa kategoria przedmiotu' },
        { name: 'opis', type: 'string', description: 'Szczegółowy opis przedmiotu' },
        { name: 'lokalizacja_opis', type: 'string', description: 'Tekstowy opis miejsca znalezienia' },
        { name: 'lokalizacja_gps_lat', type: 'number', description: 'Szerokość geograficzna (WGS84)' },
        { name: 'lokalizacja_gps_lng', type: 'number', description: 'Długość geograficzna (WGS84)' },
        { name: 'miejsce_przechowywania', type: 'string', description: 'Gdzie przedmiot jest przechowywany' },
        { name: 'kontakt_jednostki', type: 'string', description: 'Dane kontaktowe do jednostki' },
        { name: 'pytanie_weryfikacyjne', type: 'string', description: 'Pytanie dla właściciela' },
        { name: 'status_przedmiotu', type: 'string', description: 'Status (przechowywany/wydany/etc)' },
        { name: 'photo_url', type: 'string', description: 'URL do zdjęcia przedmiotu' },
      ],
    },
    items: items.map((item, index) => ({
      id: index + 1,
      jednostka_nazwa: `${unit.name} – Wydział Rzeczy Znalezionych`,
      jednostka_gmina: unit.name,
      jednostka_powiat: unit.county,
      jednostka_wojewodztwo: unit.voivodeship,
      data_znalezienia: item.foundDate,
      data_przyjecia: item.foundDate,
      kategoria: item.category,
      opis: item.description,
      lokalizacja_opis: item.location?.address || '',
      lokalizacja_gps_lat: item.location?.lat || null,
      lokalizacja_gps_lng: item.location?.lng || null,
      miejsce_przechowywania: item.storageLocation,
      kontakt_jednostki: item.contactInfo,
      pytanie_weryfikacyjne: item.verificationQuestion || '',
      status_przedmiotu: item.status,
      photo_url: item.photoUrl || '',
    })),
  };
  
  return JSON.stringify(json, null, 2);
}

/**
 * Pobiera plik CSV
 */
export function downloadCSV(items: RegistryItem[], unit: JSTUnit): void {
  const csv = generateCSV(items, unit);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  const date = new Date().toISOString().split('T')[0];
  link.download = `rzeczy_znalezione_${unit.name.replace(/\s+/g, '_')}_${date}.csv`;
  link.click();
}

/**
 * Pobiera plik JSON
 */
export function downloadJSON(items: RegistryItem[], unit: JSTUnit): void {
  const json = generateJSON(items, unit);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  const date = new Date().toISOString().split('T')[0];
  link.download = `rzeczy_znalezione_${unit.name.replace(/\s+/g, '_')}_${date}.json`;
  link.click();
}
