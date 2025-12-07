// Słownik mapowania kategorii dla ujednolicenia danych z różnych źródeł
// Używany przy imporcie CSV oraz analizie AI

export const STANDARD_CATEGORIES = [
  'Dokumenty i środki płatnicze',
  'Elektronika i sprzęt',
  'Klucze i przedmioty codzienne',
  'Odzież i akcesoria',
  'Biżuteria i cenne drobiazgi',
  'Torby, plecaki i bagaże',
  'Przedmioty specjalne / inne',
] as const;

export type StandardCategory = typeof STANDARD_CATEGORIES[number];

// Mapowanie różnych wariantów nazw na standardowe kategorie
export const categoryMappingDict: Record<string, StandardCategory> = {
  // Dokumenty i środki płatnicze
  'portfel': 'Dokumenty i środki płatnicze',
  'portmonetka': 'Dokumenty i środki płatnicze',
  'portfele': 'Dokumenty i środki płatnicze',
  'dowod': 'Dokumenty i środki płatnicze',
  'dowód': 'Dokumenty i środki płatnicze',
  'dowód osobisty': 'Dokumenty i środki płatnicze',
  'paszport': 'Dokumenty i środki płatnicze',
  'prawo jazdy': 'Dokumenty i środki płatnicze',
  'karta kredytowa': 'Dokumenty i środki płatnicze',
  'karta płatnicza': 'Dokumenty i środki płatnicze',
  'banknoty': 'Dokumenty i środki płatnicze',
  'pieniądze': 'Dokumenty i środki płatnicze',
  'pieniadze': 'Dokumenty i środki płatnicze',
  'gotówka': 'Dokumenty i środki płatnicze',
  'gotowka': 'Dokumenty i środki płatnicze',
  'legitymacja': 'Dokumenty i środki płatnicze',
  'dokument': 'Dokumenty i środki płatnicze',
  'dokumenty': 'Dokumenty i środki płatnicze',
  
  // Elektronika i sprzęt
  'telefon': 'Elektronika i sprzęt',
  'smartfon': 'Elektronika i sprzęt',
  'smartphone': 'Elektronika i sprzęt',
  'iphone': 'Elektronika i sprzęt',
  'samsung': 'Elektronika i sprzęt',
  'laptop': 'Elektronika i sprzęt',
  'komputer': 'Elektronika i sprzęt',
  'tablet': 'Elektronika i sprzęt',
  'słuchawki': 'Elektronika i sprzęt',
  'sluchawki': 'Elektronika i sprzęt',
  'słuchawki bluetooth': 'Elektronika i sprzęt',
  'airpods': 'Elektronika i sprzęt',
  'powerbank': 'Elektronika i sprzęt',
  'ładowarka': 'Elektronika i sprzęt',
  'ladowarka': 'Elektronika i sprzęt',
  'kabel': 'Elektronika i sprzęt',
  'aparat fotograficzny': 'Elektronika i sprzęt',
  'aparat': 'Elektronika i sprzęt',
  'kamera': 'Elektronika i sprzęt',
  'elektronika': 'Elektronika i sprzęt',
  'sprzęt elektroniczny': 'Elektronika i sprzęt',
  'sprzet elektroniczny': 'Elektronika i sprzęt',
  
  // Klucze i przedmioty codzienne
  'klucze': 'Klucze i przedmioty codzienne',
  'kluczyk': 'Klucze i przedmioty codzienne',
  'kluczyki': 'Klucze i przedmioty codzienne',
  'pęk kluczy': 'Klucze i przedmioty codzienne',
  'pek kluczy': 'Klucze i przedmioty codzienne',
  'brelok': 'Klucze i przedmioty codzienne',
  'pilot samochodowy': 'Klucze i przedmioty codzienne',
  'pilot': 'Klucze i przedmioty codzienne',
  'okulary': 'Klucze i przedmioty codzienne',
  'okulary przeciwsłoneczne': 'Klucze i przedmioty codzienne',
  'parasol': 'Klucze i przedmioty codzienne',
  'parasolka': 'Klucze i przedmioty codzienne',
  'butelka': 'Klucze i przedmioty codzienne',
  'termos': 'Klucze i przedmioty codzienne',
  'kubek': 'Klucze i przedmioty codzienne',
  
  // Odzież i akcesoria
  'kurtka': 'Odzież i akcesoria',
  'płaszcz': 'Odzież i akcesoria',
  'plaszcz': 'Odzież i akcesoria',
  'bluza': 'Odzież i akcesoria',
  'sweter': 'Odzież i akcesoria',
  'spodnie': 'Odzież i akcesoria',
  'szalik': 'Odzież i akcesoria',
  'rękawiczki': 'Odzież i akcesoria',
  'rekawiczki': 'Odzież i akcesoria',
  'czapka': 'Odzież i akcesoria',
  'kapelusz': 'Odzież i akcesoria',
  'szal': 'Odzież i akcesoria',
  'chusta': 'Odzież i akcesoria',
  'buty': 'Odzież i akcesoria',
  'but': 'Odzież i akcesoria',
  'sneakersy': 'Odzież i akcesoria',
  'adidasy': 'Odzież i akcesoria',
  'odzież': 'Odzież i akcesoria',
  'odziez': 'Odzież i akcesoria',
  'ubrania': 'Odzież i akcesoria',
  'ubranie': 'Odzież i akcesoria',
  
  // Biżuteria i cenne drobiazgi
  'biżuteria': 'Biżuteria i cenne drobiazgi',
  'bizuteria': 'Biżuteria i cenne drobiazgi',
  'łańcuszek': 'Biżuteria i cenne drobiazgi',
  'lancuszek': 'Biżuteria i cenne drobiazgi',
  'naszyjnik': 'Biżuteria i cenne drobiazgi',
  'pierścionek': 'Biżuteria i cenne drobiazgi',
  'pierscionek': 'Biżuteria i cenne drobiazgi',
  'obrączka': 'Biżuteria i cenne drobiazgi',
  'obraczka': 'Biżuteria i cenne drobiazgi',
  'kolczyki': 'Biżuteria i cenne drobiazgi',
  'bransoletka': 'Biżuteria i cenne drobiazgi',
  'zegarek': 'Biżuteria i cenne drobiazgi',
  'zegar': 'Biżuteria i cenne drobiazgi',
  'wisiorek': 'Biżuteria i cenne drobiazgi',
  
  // Torby, plecaki i bagaże
  'torba': 'Torby, plecaki i bagaże',
  'torebka': 'Torby, plecaki i bagaże',
  'plecak': 'Torby, plecaki i bagaże',
  'walizka': 'Torby, plecaki i bagaże',
  'bagaż': 'Torby, plecaki i bagaże',
  'bagaz': 'Torby, plecaki i bagaże',
  'saszetka': 'Torby, plecaki i bagaże',
  'nerka': 'Torby, plecaki i bagaże',
  'walizka podróżna': 'Torby, plecaki i bagaże',
  'torba podróżna': 'Torby, plecaki i bagaże',
  'torba sportowa': 'Torby, plecaki i bagaże',
  'worek': 'Torby, plecaki i bagaże',
  'reklamówka': 'Torby, plecaki i bagaże',
  'torba na zakupy': 'Torby, plecaki i bagaże',
  
  // Przedmioty specjalne / inne
  'rower': 'Przedmioty specjalne / inne',
  'hulajnoga': 'Przedmioty specjalne / inne',
  'zabawka': 'Przedmioty specjalne / inne',
  'książka': 'Przedmioty specjalne / inne',
  'ksiazka': 'Przedmioty specjalne / inne',
  'notes': 'Przedmioty specjalne / inne',
  'zeszyt': 'Przedmioty specjalne / inne',
  'piłka': 'Przedmioty specjalne / inne',
  'pilka': 'Przedmioty specjalne / inne',
  'inne': 'Przedmioty specjalne / inne',
  'różne': 'Przedmioty specjalne / inne',
  'rozne': 'Przedmioty specjalne / inne',
  'inne przedmioty': 'Przedmioty specjalne / inne',
};

/**
 * Mapuje dowolną kategorię na standardową kategorię
 * Używa słownika lub zwraca "Przedmioty specjalne / inne" jeśli nie znaleziono
 */
export function mapToStandardCategory(rawCategory: string): StandardCategory {
  const normalized = rawCategory.toLowerCase().trim();
  
  // Sprawdź czy to już standardowa kategoria
  if (STANDARD_CATEGORIES.includes(rawCategory as StandardCategory)) {
    return rawCategory as StandardCategory;
  }
  
  // Szukaj w słowniku
  if (categoryMappingDict[normalized]) {
    return categoryMappingDict[normalized];
  }
  
  // Szukaj częściowego dopasowania
  for (const [key, value] of Object.entries(categoryMappingDict)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }
  
  // Domyślnie zwróć "inne"
  return 'Przedmioty specjalne / inne';
}

/**
 * Parsuje i waliduje kategorię z AI lub importu CSV
 */
export function validateAndMapCategory(category: string | undefined): StandardCategory {
  if (!category) return 'Przedmioty specjalne / inne';
  return mapToStandardCategory(category);
}
