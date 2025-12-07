# ⚡ Quick Start Guide

Szybki start z **Centralną Platformą Rzeczy Znalezionych** w 5 minut!

---

## 🚀 Installation (2 minuty)

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/centralna-platforma-rzeczy-znalezionych.git
cd centralna-platforma-rzeczy-znalezionych
npm install
```

### 2. Setup OpenAI API Key
```bash
# Skopiuj example env
cp .env.example .env

# Edytuj .env i dodaj swój klucz
# VITE_OPENAI_API_KEY=sk-your-key-here
```

**Gdzie wziąć klucz?**
1. Idź na: https://platform.openai.com/api-keys
2. Zaloguj się / Zarejestruj
3. Kliknij "Create new secret key"
4. Skopiuj klucz do `.env`

### 3. Start Development Server
```bash
npm run dev
```

Otwórz: **http://localhost:5173** 🎉

---

## 📸 Pierwszy przedmiot (3 minuty)

### Tryb AI (z zdjęciem)

**Krok 1: Formularz**
1. Wybierz **"AI + Zdjęcie"**
2. Kliknij pole upload i wybierz zdjęcie (np. portfel, telefon, klucze)
3. Poczekaj ~5s na analizę GPT-4
4. ✅ Formularz wypełni się automatycznie!

**Krok 2: Weryfikacja**
1. Sprawdź kategorię (AI ma ~85% accuracy)
2. Popraw opis jeśli potrzeba
3. Kliknij **"Dodaj do listy roboczej"**

**Krok 3: Lista robocza**
1. Zobacz swój przedmiot w tabeli
2. Możesz dodać więcej (kliknij **"+ Dodaj kolejny"**)
3. Lub kliknij **"Przejdź do eksportu"**

**Krok 4: Eksport**
1. Kliknij **"CSV"** lub **"JSON"**
2. Plik pobierze się automatycznie
3. Gotowe! 🎉

---

## ✍️ Tryb ręczny (bez zdjęcia)

**Krok 1: Formularz**
1. Wybierz **"Ręczne wprowadzanie"**
2. Wypełnij wszystkie pola:
   - Kategoria (wybierz z listy)
   - Opis (min. 20 znaków)
   - Lokalizacja (użyj autocomplete)
   - Daty (found_date + reception_date)
   - Storage location
   - Status
   - Contact info
   - Pytanie weryfikacyjne (opcjonalnie)

**Krok 2-4:** Jak w trybie AI

---

## 🗺️ Autocomplete lokalizacji

### Jak używać?

1. **Wpisz adres** np. "Plac Defilad"
2. **Poczekaj 500ms** (debounce)
3. **Wybierz z listy** sugestii
4. **Lub kliknij mapę** aby wybrać ręcznie
5. **Lub użyj "Użyj mojej lokalizacji"** (wymaga uprawnień)

### Tips:
- Im bardziej konkretny adres, tym lepiej
- System wyszukuje tylko w Polsce
- Autocomplete używa OpenStreetMap Nominatim API (darmowe!)

---

## 📋 Zarządzanie listą roboczą

### Edycja przedmiotu
1. Kliknij ikonę **✏️ (Edit)** obok przedmiotu
2. Zmień dowolne pola
3. Kliknij **"Zapisz zmiany"**

### Usuwanie przedmiotu
1. Kliknij ikonę **🗑️ (Trash)** obok przedmiotu
2. Potwierdź usunięcie
3. Przedmiot zniknie z listy

---

## 📊 Format eksportu

### CSV
Gotowy do importu w Excel/Google Sheets:
```csv
id,jst_unit,category,description,...
"item-123...","Warszawa, Mazowieckie","Elektronika","iPhone 14...",...
```

**Encoding:** UTF-8 with BOM (Excel friendly)

### JSON
Machine-readable format dla API:
```json
[
  {
    "id": "item-123...",
    "jst_unit": "Warszawa, Mazowieckie",
    "category": "Elektronika",
    "description": "iPhone 14...",
    ...
  }
]
```

**Standard:** 17-polowy schemat dane.gov.pl

---

## 🎨 Dostosowanie JST

### Zmiana jednostki
1. Kliknij **ikonę profilu** (prawy górny róg)
2. Zobacz dane JST: **Warszawa, Mazowieckie**
3. Kod domyślnie ustawia Warszawę

**Jak zmienić na swoją JST?**

Edytuj `/components/OfficialWizard.tsx`, linia ~58:
```typescript
const [data, setData] = useState<RegistryData>({
  jstUnit: {
    name: 'Twoje Miasto',      // ← zmień
    county: 'Twoje Województwo', // ← zmień
    teryt: '1465011',           // ← zmień na kod TERYT
  },
  ...
});
```

**Gdzie znaleźć kod TERYT?**
- https://eteryt.stat.gov.pl/

---

## ⌨️ Keyboard Shortcuts

- **Tab** – nawigacja między polami
- **Enter** – submit formularza
- **Escape** – zamknij modal
- **Space** – toggle checkbox (future)

---

## 🐛 Troubleshooting

### Obrazek nie kompresuje się
**Problem:** "Kompresja obrazu..." nieskończenie długo

**Rozwiązanie:**
1. Sprawdź format obrazu (tylko JPEG, PNG, WebP)
2. Sprawdź rozmiar (<50MB)
3. Odśwież stronę i spróbuj ponownie

### AI nie działa
**Problem:** "Błąd analizy AI"

**Rozwiązanie:**
1. Sprawdź API key w `.env`
2. Sprawdź limit rate OpenAI (60 req/min)
3. Sprawdź saldo konta OpenAI

### Autocomplete nie działa
**Problem:** Brak sugestii lokalizacji

**Rozwiązanie:**
1. Sprawdź połączenie z internetem
2. OpenStreetMap API może być przeciążone (rzadkie)
3. Spróbuj bardziej konkretnego adresu
4. Użyj kliknięcia na mapie jako fallback

### Export nie pobiera się
**Problem:** Kliknięcie CSV/JSON nic nie robi

**Rozwiązanie:**
1. Sprawdź czy masz przedmioty w liście roboczej
2. Sprawdź console (F12) czy są błędy
3. Spróbuj innej przeglądarki

---

## 📚 Następne kroki

### Po pierwszym przedmiocie:
1. ✅ Przeczytaj [README.md](README.md) – pełna dokumentacja
2. ✅ Zobacz [API_SCHEMA.md](API_SCHEMA.md) – standard danych
3. ✅ Sprawdź [DEMO_DATA.json](DEMO_DATA.json) – przykładowe dane
4. ✅ Przeczytaj [CONTRIBUTING.md](CONTRIBUTING.md) – jeśli chcesz pomóc

### Development:
```bash
# Type checking
npm run type-check

# Build production
npm run build

# Preview production build
npm run preview
```

### Testowanie z demo data:
1. Importuj `DEMO_DATA.json` jako reference
2. Porównaj swój export z demo schema
3. Upewnij się że wszystkie 17 pól jest wypełnionych

---

## 🎯 Best Practices

### Dla urzędników:
1. **Rób zdjęcia w dobrym świetle** – AI działa lepiej
2. **Dodawaj unikalne cechy** w opisie – ułatwia weryfikację
3. **Używaj konkretnych pytań weryfikacyjnych** – trudnych do odgadnięcia
4. **Backup danych regularnie** – eksportuj CSV co tydzień
5. **Sprawdzaj kategorię AI** – czasem się myli

### Dla developerów:
1. **Zawsze testuj z prawdziwymi zdjęciami** – nie używaj stockowych
2. **Monitoruj koszty OpenAI API** – GPT-4 Vision jest drogi
3. **Implementuj retry logic** – API może timeoutować
4. **Cachuj wyniki AI** – nie analizuj tego samego zdjęcia 2x
5. **Waliduj dane przed eksportem** – schema validation

---

## 💡 Pro Tips

### Optymalizacja kosztów AI:
- Kompresja do 200KB redukuje koszty o ~70%
- Batch processing – analizuj wiele zdjęć naraz (future)
- Cache results – przechowuj wyniki w localStorage

### Szybsze wprowadzanie:
- Używaj keyboard shortcuts
- Autocomplete lokalizacji zapamiętuje ostatnie wybory
- Kopiuj contact_info z profilu JST

### Lepsza jakość AI:
- Zdjęcia w dobrej rozdzielczości (min. 640x640)
- Przedmiot na jednolitym tle
- Dobre oświetlenie (naturalne światło najlepsze)
- Unikaj rozmycia/motion blur

---

## 🆘 Potrzebujesz pomocy?

- 📧 Email: support@example.com
- 💬 Discord: [Link]
- 🐛 Issues: https://github.com/yourusername/repo/issues
- 📖 Docs: [README.md](README.md)

---

<div align="center">
  <strong>Gotowy do digitalizacji? Powodzenia! 🚀</strong>
  <br />
  <sub>HackNation 2025 – Cyfryzacja która ma sens</sub>
</div>
