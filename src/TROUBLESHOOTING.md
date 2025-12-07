# 🔧 FINDX - Troubleshooting Guide

## Naprawione błędy w tej wersji ✅

### 1. ✅ Invalid Key Error (NAPRAWIONE)
**Błąd:** `Invalid key: found/1763281988726-Zdjęcie WhatsApp...`

**Przyczyna:** Supabase Storage nie akceptuje polskich znaków (ą, ć, ę, ł, etc.) i spacji w nazwach plików.

**Rozwiązanie:**
- Dodano funkcję `sanitizeFilename()` która:
  - Usuwa polskie znaki (ą→a, ć→c, ę→e, etc.)
  - Zamienia spacje na myślniki (-)
  - Usuwa wszystkie znaki specjalne
  - Konwertuje do lowercase

**Przykład:**
- Przed: `Zdjęcie WhatsApp 2025-11-06 o 09.49.23_d841c346.jpg`
- Po: `zdjecie-whatsapp-2025-11-06-o-09.49.23_d841c346.jpg`

### 2. ✅ Geolocation Error (NAPRAWIONE)
**Błąd:** `Geolocation error: {}`

**Przyczyna:** 
- Brak uprawnień do geolokalizacji
- Brak HTTPS (wymagane przez przeglądarki)
- Timeout

**Rozwiązanie:**
- Dodano lepszy error handling z opcjami timeout
- Domyślna lokalizacja (Warszawa) jeśli geolokalizacja nie działa
- Lepsze komunikaty w console.log
- User-friendly feedback

---

## Częste problemy i rozwiązania

### Problem: "Failed to analyze image"

**Możliwe przyczyny:**
1. Timeout OpenAI API (>30 sekund)
2. Rate limit OpenAI (zbyt wiele requestów)
3. Brak OPENAI_API_KEY
4. Zły format zdjęcia

**Debugowanie:**
```javascript
// Sprawdź w console:
"Analyzing image with AI..." // ← Jeśli tu się zatrzymało, to timeout
"OpenAI API error: ..." // ← Szczegóły błędu
```

**Rozwiązania:**
- Poczekaj 1-2 minuty i spróbuj ponownie
- Użyj mniejszego zdjęcia (<2MB)
- Sprawdź czy OPENAI_API_KEY jest ustawiony
- Upewnij się że zdjęcie jest w formacie JPG/PNG

---

### Problem: "Upload failed"

**Możliwe przyczyny:**
1. Plik za duży (>10MB)
2. Zły format (nie JPG/PNG)
3. Bucket nie istnieje
4. Brak uprawnień Supabase

**Debugowanie:**
```javascript
// Sprawdź w console:
"Uploading image to storage..." 
"Sanitized file path: found/..." // ← Sprawdź czy nazwa jest OK
"Upload error: ..." // ← Szczegóły błędu
```

**Rozwiązania:**
- Zmniejsz rozmiar zdjęcia (<10MB)
- Użyj JPG lub PNG
- Odśwież stronę (bucket utworzy się automatycznie)
- Sprawdź logi w Supabase Dashboard

---

### Problem: Brak dopasowań (Matches)

**To normalne!** 

**Powody:**
- Baza jest pusta (nikt jeszcze nic nie zgłosił)
- Opis jest zbyt ogólny ("czarny przedmiot")
- Lokalizacja za daleko (zwiększ promień)
- Threshold zbyt wysoki (obecnie 65%)

**Jak przetestować:**
1. Najpierw zgłoś 2-3 znalezione przedmioty (z różnymi zdjęciami)
2. Potem zgłoś zgubę z podobnym opisem
3. System powinien pokazać dopasowania

**Przykład dobrego testu:**
```
1. Zgłoś znalezisko: "Czarny portfel skórzany Wittchen z kartą Multisport"
2. Zgłoś zgubę: "Portfel czarny z kartami"
→ Powinien pokazać 85-90% match
```

---

### Problem: "Geolocation not working"

**Przyczyny:**
- Brak uprawnień w przeglądarce
- HTTP zamiast HTTPS
- Blokada prywatności/VPN

**Rozwiązanie:**
1. System automatycznie użyje Warszawy jako default
2. Możesz ręcznie wpisać lokalizację w wyszukiwarkę
3. Lub wprowadzić współrzędne GPS ręcznie

**Jak dać uprawnienia:**
- Chrome: Kliknij ikonę zamka → Lokalizacja → Zezwól
- Firefox: Kliknij ikonę tarczy → Uprawnienia → Lokalizacja
- Safari: Preferencje → Strony internetowe → Lokalizacja

---

### Problem: "AI takes too long" (>10 sekund)

**Normalny czas:**
- Upload: 1-2 sekundy
- AI analiza: 2-5 sekund
- Embedding: <1 sekunda
- **Total: 3-8 sekund**

**Jeśli trwa dłużej:**
1. Sprawdź wielkość zdjęcia (idealne: <2MB)
2. Sprawdź internet connection
3. OpenAI może mieć high load (spróbuj później)

**Workaround:**
- Zmniejsz rozdzielczość zdjęcia przed uploadem
- Spróbuj w innym czasie (API może być obciążone)

---

### Problem: Storage bucket errors

**Błąd:** `Bucket does not exist`

**Rozwiązanie:**
Backend automatycznie tworzy bucket przy starcie. Jeśli nie działa:

1. Odśwież stronę (to uruchomi init ponownie)
2. Sprawdź logi backend:
   ```
   "Creating storage bucket: make-ed9b570b-findx-images"
   "Storage bucket created successfully" ← powinno się pojawić
   ```
3. Jeśli dalej nie działa, bucket może być zablokowany - sprawdź Supabase Dashboard

---

### Problem: Console jest pełen errorów

**Które errory można zignorować:**
- ❌ `Failed to load resource` - czasem normalne przy CORS
- ❌ `Warning: Each child in a list should have a unique "key" prop` - kosmetyczne

**Które wymagają uwagi:**
- ✅ `OpenAI API error: 401` - zły API key
- ✅ `OpenAI API error: 429` - rate limit (poczekaj)
- ✅ `Upload error:` - problem z storage
- ✅ `Failed to analyze image:` - problem z AI

---

## Backend Debugging

### Sprawdź czy backend działa:

1. Kliknij "Test API Connection" (prawy dolny róg)
2. Powinno pokazać: ✅ "Backend połączony poprawnie!"

### Jeśli nie działa:

**Sprawdź w Supabase Dashboard:**
1. Przejdź do Edge Functions
2. Znajdź `make-server-ed9b570b`
3. Sprawdź logs
4. Powinieneś zobaczyć:
   ```
   "Storage bucket already exists"
   "GET /make-server-ed9b570b/health" → 200
   ```

### Najczęstsze błędy backend:

1. **OPENAI_API_KEY not set**
   - Sprawdź Environment Variables w Supabase
   - Dodaj OPENAI_API_KEY

2. **Bucket permission denied**
   - Sprawdź Storage policies
   - Service role key powinno mieć full access

3. **KV store errors**
   - Sprawdź czy tabela `kv_store_ed9b570b` istnieje
   - Nie powinna być usuwana ręcznie

---

## Performance Tips

### Optymalizacja uploadu:
1. Użyj zdjęć 1-2MB (AI nie potrzebuje 4K)
2. Format JPG jest lepszy niż PNG dla zdjęć
3. Crop zdjęcie do przedmiotu (mniej tła = szybsza analiza)

### Optymalizacja matchingu:
1. Bądź szczegółowy w opisie (nie "czarny portfel" ale "czarny skórzany portfel marki Wittchen z kartą Multisport")
2. Dodaj unikalne cechy (naklejki, zadrapania)
3. Zwiększ promień wyszukiwania jeśli brak dopasowań

---

## Kontakt z błędami

Jeśli znajdziesz błąd:

1. **Otwórz Console** (F12 → Console)
2. **Skopiuj błąd** (cały czerwony tekst)
3. **Sprawdź logi backend** (Supabase Dashboard → Edge Functions → Logs)
4. **Screenshot** - czasem pomaga zobaczyć UI state

**Najważniejsze informacje:**
- Dokładny komunikat błędu
- Co robiłeś przed błędem
- Logs z console
- Logs z backend (jeśli dostępne)

---

## Quick Fixes (Szybkie rozwiązania)

### "Nic nie działa!"
1. Odśwież stronę (Ctrl+F5)
2. Wyczyść cache przeglądarki
3. Spróbuj w trybie incognito
4. Sprawdź "Test API Connection"

### "Upload działa, ale AI nie analizuje"
1. Sprawdź czy OPENAI_API_KEY jest ustawiony
2. Zobacz console logs podczas uploadu
3. Poczekaj 30 sekund (może być timeout)
4. Spróbuj z mniejszym zdjęciem

### "Dopasowania nie pokazują się"
1. Sprawdź czy localStorage ma `findx_lost_item_id`
2. Odśwież stronę
3. Zgłoś najpierw znaleziska, potem zgubę
4. Zwiększ promień wyszukiwania

---

**Powodzenia! 🎯**

Większość problemów rozwiązuje się przez odświeżenie strony lub poczekanie chwilę (rate limiting).
