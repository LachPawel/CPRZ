# 📊 API Schema - Centralna Platforma Rzeczy Znalezionych

Dokumentacja standardu danych dla integracji z **dane.gov.pl**

---

## 📋 Standard 17-polowy

### Podstawowa struktura JSON

```json
{
  "id": "string (required)",
  "jst_unit": "string (required)",
  "category": "string (required)",
  "description": "string (required)",
  "location": {
    "lat": "number (required)",
    "lng": "number (required)",
    "address": "string (optional)"
  },
  "found_date": "string (ISO 8601, required)",
  "reception_date": "string (ISO 8601, required)",
  "storage_location": "string (required)",
  "status": "string (required)",
  "contact_info": "string (required)",
  "verification_question": "string (optional)",
  "photo_url": "string (optional)",
  "ai_confidence": "number (0-1, optional)",
  "item_type": "string (optional)",
  "ai_description": "string (optional)",
  "width": "number (pixels, optional)",
  "height": "number (pixels, optional)",
  "created_at": "string (ISO 8601, required)"
}
```

---

## 🔍 Szczegółowy opis pól

### 1. `id` (string, required)
Unikalny identyfikator przedmiotu w systemie.

**Format:** `item-{timestamp}-{random}`

**Przykład:**
```json
"id": "item-1735831234567-abc123def"
```

**Walidacja:**
- Musi być unikalny w całym systemie
- Zalecany format: timestamp + random string
- Min. długość: 10 znaków

---

### 2. `jst_unit` (string, required)
Jednostka samorządu terytorialnego (JST) która przechowuje przedmiot.

**Format:** `{Miasto/Gmina}, {Województwo}`

**Przykład:**
```json
"jst_unit": "Warszawa, Mazowieckie"
```

**Dozwolone wartości:**
- Wszystkie miasta wojewódzkie
- Wszystkie gminy w Polsce
- Format: Nazwa, Województwo

**Walidacja:**
- Musi zawierać przecinek
- Województwo musi być z listy 16 województw

---

### 3. `category` (string, required)
Kategoria przedmiotu według standardowej klasyfikacji.

**Dozwolone wartości:**
1. `"Dokumenty i portfele"`
2. `"Elektronika"`
3. `"Klucze"`
4. `"Biżuteria"`
5. `"Odzież i akcesoria"`
6. `"Torby i plecaki"`
7. `"Okulary"`
8. `"Zabawki"`
9. `"Rowery i hulajnogi"`
10. `"Zwierzęta"`
11. `"Książki i media"`
12. `"Inne"`

**Przykład:**
```json
"category": "Dokumenty i portfele"
```

**Walidacja:**
- Wartość MUSI być z powyższej listy
- Case-sensitive (duże litery mają znaczenie)

---

### 4. `description` (string, required)
Szczegółowy opis przedmiotu umożliwiający identyfikację.

**Wymagania:**
- Min. 20 znaków
- Max. 1000 znaków
- Powinien zawierać: kolor, markę, stan, unikalne cechy

**Przykład:**
```json
"description": "Czarny portfel skórzany marki Calvin Klein. Wewnątrz dokumenty: prawo jazdy, dowód osobisty. Stan dobry, niewielkie ślady użytkowania."
```

**Best practices:**
- Używaj konkretnych nazw marek
- Opisz kolor, rozmiar, stan
- Wymień zawartość (jeśli dotyczy)
- Dodaj unikalne cechy (grawerowanie, uszkodzenia)

---

### 5. `location` (object, required)
Lokalizacja gdzie przedmiot został znaleziony.

**Struktura:**
```typescript
{
  lat: number;      // Szerokość geograficzna (required)
  lng: number;      // Długość geograficzna (required)
  address?: string; // Adres tekstowy (optional)
}
```

**Przykład:**
```json
"location": {
  "lat": 52.2297,
  "lng": 21.0122,
  "address": "Plac Defilad 1, Warszawa"
}
```

**Walidacja:**
- `lat`: -90 do 90 (Polska: ~49 do 55)
- `lng`: -180 do 180 (Polska: ~14 do 24)
- `address`: opcjonalny, max 200 znaków

---

### 6. `found_date` (string, required)
Data znalezienia przedmiotu.

**Format:** ISO 8601 date (YYYY-MM-DD)

**Przykład:**
```json
"found_date": "2025-12-01"
```

**Walidacja:**
- Nie może być w przyszłości
- Format: YYYY-MM-DD
- Min: 2000-01-01

---

### 7. `reception_date` (string, required)
Data przyjęcia przedmiotu do urzędu.

**Format:** ISO 8601 date (YYYY-MM-DD)

**Przykład:**
```json
"reception_date": "2025-12-01"
```

**Walidacja:**
- Nie może być wcześniejsza niż `found_date`
- Nie może być w przyszłości
- Format: YYYY-MM-DD

---

### 8. `storage_location` (string, required)
Lokalizacja przechowywania w magazynie urzędu.

**Wymagania:**
- Min. 5 znaków
- Powinien być precyzyjny dla łatwego odnalezienia

**Przykład:**
```json
"storage_location": "Magazyn A, półka 12, pudełko 45"
```

**Best practices:**
- Używaj hierarchicznej struktury: Budynek → Pomieszczenie → Miejsce
- Numeruj precyzyjnie
- Dla wartościowych przedmiotów: wskaż sejf/zabezpieczenia

---

### 9. `status` (string, required)
Aktualny status przedmiotu w systemie.

**Dozwolone wartości:**
- `"W przechowaniu"` – czeka na odbiór
- `"Wydany"` – zwrócony właścicielowi
- `"Przekazany do licytacji"` – po okresie przechowywania
- `"Zniszczony"` – brak wartości/niebezpieczny
- `"W weryfikacji"` – trwa proces weryfikacji właściciela

**Przykład:**
```json
"status": "W przechowaniu"
```

**Walidacja:**
- Wartość MUSI być z powyższej listy

---

### 10. `contact_info` (string, required)
Dane kontaktowe do urzędu/wydziału rzeczy znalezionych.

**Wymagania:**
- Musi zawierać minimum: adres + telefon lub email
- Max 500 znaków

**Przykład:**
```json
"contact_info": "Biuro Rzeczy Znalezionych, ul. Marszałkowska 1, tel. 22 443 44 44, rzeczy.znalezione@um.warszawa.pl"
```

**Best practices:**
- Nazwa wydziału
- Adres fizyczny
- Telefon kontaktowy
- Email
- Godziny otwarcia (opcjonalnie)

---

### 11. `verification_question` (string, optional)
Pytanie weryfikacyjne do potwierdzenia tożsamości właściciela.

**Wymagania:**
- Min. 10 znaków (jeśli podane)
- Max. 200 znaków
- Powinno być konkretne i trudne do odgadnięcia

**Przykład:**
```json
"verification_question": "Jakie dokumenty były w portfelu?"
```

**Best practices:**
- Pytaj o szczegóły niewidoczne na zdjęciu
- Dla dokumentów: numery, daty ważności
- Dla elektroniki: zawartość, tapeta ekranu
- Dla biżuterii: grawerowanie

---

### 12. `photo_url` (string, optional)
URL do zdjęcia przedmiotu.

**Wymagania:**
- Valid HTTP/HTTPS URL
- Zalecany format: JPEG, PNG, WebP
- Max rozmiar obrazu: 5MB
- Zalecana rozdzielczość: 800x600 do 1920x1080

**Przykład:**
```json
"photo_url": "https://storage.dane.gov.pl/rzeczy-znalezione/items/abc123.jpg"
```

**Walidacja:**
- Must start with http:// or https://
- Zalecane domeny: storage.dane.gov.pl lub CDN urzędu

---

### 13. `ai_confidence` (number, optional)
Poziom pewności AI przy automatycznym rozpoznawaniu (0-1).

**Zakres:** 0.0 - 1.0
- `0.0-0.5` – niska pewność
- `0.5-0.8` – średnia pewność  
- `0.8-1.0` – wysoka pewność

**Przykład:**
```json
"ai_confidence": 0.92
```

**Użycie:**
- Tylko dla przedmiotów rozpoznanych przez AI
- Pomaga w ocenie jakości automatycznej kategoryzacji

---

### 14. `item_type` (string, optional)
Typ przedmiotu w języku angielskim (dla ML/AI processing).

**Przykłady:**
```json
"item_type": "wallet"
"item_type": "smartphone"
"item_type": "keys"
"item_type": "ring"
"item_type": "backpack"
```

**Użycie:**
- Standardowe nazwy dla ML models
- Ułatwia search i aggregację
- Lowercase, bez spacji

---

### 15. `ai_description` (string, optional)
Opis wygenerowany przez AI (w języku angielskim).

**Przykład:**
```json
"ai_description": "Black leather wallet containing identification documents"
```

**Użycie:**
- Backup dla ludzkiego opisu
- Może zawierać dodatkowe szczegóły wykryte przez AI
- Używany do ML training data

---

### 16-17. `width`, `height` (number, optional)
Wymiary zdjęcia w pikselach.

**Przykład:**
```json
"width": 1024,
"height": 768
```

**Użycie:**
- Metadata zdjęcia
- Pomaga w optymalizacji wyświetlania
- Nie wymiary fizyczne przedmiotu!

---

### 18. `created_at` (string, required)
Timestamp utworzenia rekordu w systemie.

**Format:** ISO 8601 datetime (YYYY-MM-DDTHH:mm:ssZ)

**Przykład:**
```json
"created_at": "2025-12-06T14:30:00Z"
```

**Walidacja:**
- Musi być w UTC timezone (kończy się na Z)
- Format: ISO 8601

---

## 📤 Format eksportu CSV

### Nagłówki kolumn
```csv
id,jst_unit,category,description,location_lat,location_lng,location_address,found_date,reception_date,storage_location,status,contact_info,verification_question,photo_url,ai_confidence,item_type,created_at
```

### Przykładowy wiersz
```csv
"item-1735831234567-abc123def","Warszawa, Mazowieckie","Dokumenty i portfele","Czarny portfel skórzany marki Calvin Klein. Wewnątrz dokumenty: prawo jazdy, dowód osobisty.",52.2297,21.0122,"Plac Defilad 1, Warszawa","2025-12-01","2025-12-01","Magazyn A, półka 12","W przechowaniu","Biuro Rzeczy Znalezionych, tel. 22 443 44 44","Jakie dokumenty były w portfelu?","https://example.com/items/wallet-001.jpg",0.92,"wallet","2025-12-01T10:30:00Z"
```

### Encoding
- **UTF-8 with BOM** – dla kompatybilności z Excel
- Separator: `,` (przecinek)
- Quote character: `"` (cudzysłów)
- Escape: `""` (podwójny cudzysłów)

---

## 🔐 Walidacja schematu

### TypeScript Interface
```typescript
interface RegistryItem {
  // Required fields
  id: string;
  jst_unit: string;
  category: StandardCategory;
  description: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  found_date: string; // ISO date
  reception_date: string; // ISO date
  storage_location: string;
  status: ItemStatus;
  contact_info: string;
  created_at: string; // ISO datetime
  
  // Optional fields
  verification_question?: string;
  photo_url?: string;
  ai_confidence?: number;
  item_type?: string;
  ai_description?: string;
  width?: number;
  height?: number;
}

type StandardCategory = 
  | "Dokumenty i portfele"
  | "Elektronika"
  | "Klucze"
  | "Biżuteria"
  | "Odzież i akcesoria"
  | "Torby i plecaki"
  | "Okulary"
  | "Zabawki"
  | "Rowery i hulajnogi"
  | "Zwierzęta"
  | "Książki i media"
  | "Inne";

type ItemStatus =
  | "W przechowaniu"
  | "Wydany"
  | "Przekazany do licytacji"
  | "Zniszczony"
  | "W weryfikacji";
```

### JSON Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": [
    "id",
    "jst_unit",
    "category",
    "description",
    "location",
    "found_date",
    "reception_date",
    "storage_location",
    "status",
    "contact_info",
    "created_at"
  ],
  "properties": {
    "id": {
      "type": "string",
      "minLength": 10
    },
    "category": {
      "type": "string",
      "enum": [
        "Dokumenty i portfele",
        "Elektronika",
        "Klucze",
        "Biżuteria",
        "Odzież i akcesoria",
        "Torby i plecaki",
        "Okulary",
        "Zabawki",
        "Rowery i hulajnogi",
        "Zwierzęta",
        "Książki i media",
        "Inne"
      ]
    },
    "ai_confidence": {
      "type": "number",
      "minimum": 0,
      "maximum": 1
    }
  }
}
```

---

## 🌐 API Endpoints (Future)

### POST /api/items
Dodaj nowy przedmiot do systemu.

**Request:**
```json
POST /api/items
Content-Type: application/json
Authorization: Bearer {token}

{
  "jst_unit": "Warszawa, Mazowieckie",
  "category": "Dokumenty i portfele",
  "description": "...",
  ...
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "item-1735831234567-abc123def",
    ...
  }
}
```

### GET /api/items
Pobierz listę przedmiotów z filtrowaniem.

**Query params:**
- `jst_unit` – filtruj po JST
- `category` – filtruj po kategorii
- `status` – filtruj po statusie
- `from_date` – od daty
- `to_date` – do daty
- `limit` – max wyników (default: 50)
- `offset` – paginacja

**Example:**
```
GET /api/items?jst_unit=Warszawa&status=W+przechowaniu&limit=20
```

---

## 📊 Statystyki i agregacja

### Agregacja danych
```json
{
  "total_items": 1234,
  "by_category": {
    "Dokumenty i portfele": 345,
    "Elektronika": 234,
    ...
  },
  "by_status": {
    "W przechowaniu": 890,
    "Wydany": 234,
    ...
  },
  "average_ai_confidence": 0.87
}
```

---

## 📝 Changelog schematu

### v1.0.0 (2025-12-06)
- Initial release
- 17-polowy standard
- Compliance z dane.gov.pl

---

**Pytania?** Skontaktuj się: api@example.com
