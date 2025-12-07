# 🎯 FINDX - AI-Powered Lost & Found Platform

## Technologie

### Frontend
- **React + TypeScript**
- **Tailwind CSS** - styling
- **Lucide React** - ikony

### Backend (Supabase Edge Functions)
- **Deno + Hono** - web server
- **Supabase Storage** - przechowywanie zdjęć
- **KV Store** - baza danych (key-value)

### AI Stack
- **OpenAI GPT-4 Vision (gpt-4o-mini)** - analiza zdjęć
- **OpenAI Embeddings (text-embedding-3-small)** - semantic search
- **Cosine Similarity** - matching algorithm

## Jak to działa

### 1. Upload znalezionego przedmiotu
1. Użytkownik uploaduje zdjęcie
2. Zdjęcie jest zapisywane w Supabase Storage
3. GPT-4 Vision analizuje zdjęcie i ekstrahuje:
   - Typ przedmiotu (portfel/klucze/telefon/etc)
   - Kolor
   - Markę/model
   - Tekst widoczny na przedmiocie
   - Unikalne cechy
   - Sugerowany opis
   - Pytanie weryfikacyjne
4. Tworzony jest embedding opisu
5. System automatycznie wyszukuje dopasowania z bazą zgub
6. Zapisywane są potencjalne match'e z scoring'iem

### 2. Zgłoszenie zguby
1. Użytkownik opisuje zgubiony przedmiot
2. AI ulepsza opis
3. Tworzony jest embedding
4. System natychmiast przeszukuje bazę znalezisk
5. Pokazywane są najlepsze dopasowania z % match
6. Filtrowanie po odległości geograficznej

### 3. Matching Algorithm
- **Semantic Similarity**: Embeddings porównywane przez cosine similarity
- **Location Filtering**: Filtrowanie po promieniu geograficznym
- **Scoring**: 0-100% z threshold 65%
- **Real-time**: Auto-matching przy każdym nowym zgłoszeniu

## API Endpoints

### Found Items
- `POST /found/analyze` - Analyze image with AI
- `POST /found/submit` - Submit found item
- `GET /found/all` - Get all found items

### Lost Items
- `POST /lost/submit` - Submit lost item
- `GET /lost/:id/matches` - Get matches for lost item

### Verification
- `POST /verify` - Verify ownership

## Struktura Bazy Danych (KV Store)

```typescript
// Found Items
found_item:{id} = {
  id: string
  filePath: string
  itemType: string
  description: string
  aiData: ImageAnalysisResult
  embedding: number[]
  location: { lat, lng, address }
  foundDate: string
  finderContact?: string
  verificationQuestion: string
  status: 'active' | 'claimed'
  createdAt: string
}

// Lost Items
lost_item:{id} = {
  id: string
  itemType: string
  description: string
  embedding: number[]
  location: { lat, lng, address }
  searchRadius: number
  lostDate: string
  ownerContact?: string
  status: 'searching' | 'found'
  createdAt: string
}

// Matches
match:{id} = {
  id: string
  foundItemId: string
  lostItemId: string
  similarityScore: number (0-100)
  status: 'pending' | 'verified' | 'rejected'
  createdAt: string
}
```

## Kluczowe Funkcje

### AI Image Analysis
```typescript
analyzeImage(imageUrl: string): Promise<ImageAnalysisResult>
```
- Rozpoznaje przedmiot ze zdjęcia
- Ekstrahuje wszystkie widoczne informacje
- Generuje pytanie weryfikacyjne

### Embeddings & Matching
```typescript
createEmbedding(text: string): Promise<number[]>
findMatches(embedding, candidates, threshold): Match[]
```
- Tworzy vector embeddings z opisów
- Wyszukuje semantycznie podobne przedmioty
- Scoring z cosine similarity

### Geographic Filtering
```typescript
calculateDistance(lat1, lon1, lat2, lon2): number
```
- Haversine formula
- Filtrowanie po promieniu (km)

## Environment Variables (Required)

- `OPENAI_API_KEY` - OpenAI API key (już ustawiony)
- `SUPABASE_URL` - Supabase project URL (auto)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (auto)
- `SUPABASE_ANON_KEY` - Supabase anon key (auto)

## Bezpieczeństwo

⚠️ **UWAGA**: Figma Make nie jest przeznaczone do zbierania danych osobowych (PII).
W produkcji należy dodać:
- Encryption at rest dla wrażliwych danych
- Access control i rate limiting
- Data retention policies
- GDPR compliance

## Możliwe Rozszerzenia

1. **Mobile App** - React Native
2. **Push Notifications** - Real-time alerts
3. **Multi-language** - AI translation
4. **Pet Recognition** - Specialized AI for animals
5. **Blockchain Verification** - Proof of ownership
6. **Integration z urzędami** - Lost & found offices
7. **Reward System** - Incentivize returns
8. **Advanced Search** - Filters, date ranges
9. **Community Moderation** - Report abuse
10. **Statistics Dashboard** - Analytics

## Koszty AI (Approximate)

- **GPT-4 Vision (gpt-4o-mini)**: $0.15 / 1M input tokens, $0.60 / 1M output tokens
- **Embeddings (text-embedding-3-small)**: $0.02 / 1M tokens
- **Średni koszt/zdjęcie**: ~$0.002-0.005
- **1000 zgłoszeń**: ~$2-5

## Performance

- **Image Analysis**: 2-5 seconds
- **Embedding Creation**: <1 second
- **Matching**: <1 second (up to 1000 items)
- **Total Upload → Results**: 3-7 seconds

---

**Built with ❤️ using OpenAI, Supabase, and React**
