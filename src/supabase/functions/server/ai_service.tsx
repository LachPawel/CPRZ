/**
 * AI Service - OpenAI Integration for FINDX
 * Handles image analysis, embeddings, and matching
 */

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

if (!OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY is not set');
}

interface ImageAnalysisResult {
  item_type: string;
  color: string;
  brand?: string;
  model?: string;
  text_on_item?: string;
  unique_features: string[];
  condition: string;
  suggested_description: string;
  verification_question: string;
  extracted_data?: {
    name?: string;
    id_number?: string;
    phone_number?: string;
    address?: string;
  };
}

/**
 * Analyze image using GPT-4 Vision
 */
export async function analyzeImage(imageUrl: string): Promise<ImageAnalysisResult> {
  const SYSTEM_PROMPT = `You are an AI that analyzes photos of found items.
Extract maximum information to help find the owner.

CRITICAL INSTRUCTION FOR VERIFICATION QUESTION:
The verification question MUST ask about details that are NOT VISIBLE in the photo but that ONLY the real owner who physically possesses the item would know.
The question should require the person to have the actual item in their hands to answer.

BAD examples (visible in photo or too general):
❌ "Jaki jest kolor?" - widoczne na zdjęciu
❌ "Jaka jest marka?" - widoczne na zdjęciu  
❌ "Gdzie to zgubiłeś?" - nie weryfikuje właściciela

EXCELLENT examples (invisible details requiring physical possession):
✅ For books: "Co jest napisane na stronie [number]?", "Jakie notatki/podkreślenia są w książce?", "Co jest w dedykacji?"
✅ For wallets: "Ile dokładnie pieniędzy jest w środku?", "Jakie karty/dokumenty oprócz widocznych są w portfelu?"
✅ For phones: "Jaką tapetę masz na ekranie głównym?", "Jaka jest nazwa pierwszej aplikacji w drugiej linijce?"
✅ For bags/backpacks: "Co dokładnie znajduje się w środku?", "Ile kieszeni ma plecak i co w nich jest?"
✅ For keys: "Do ilu pomieszczeń/miejsc są te klucze?", "Jaki numer mieszkania jest na breloku?"
✅ For jewelry: "Jaki jest napis wewnątrz pierścionka?", "Z jakiej okazji dostałeś ten przedmiot?"
✅ For watches: "Jaki czas pokazuje zegarek teraz?" (if stopped), "Co jest wygrawerowane na spodzie?"
✅ For documents: "Jaki jest numer dokumentu?" (if not fully visible), "Jakie inne dokumenty są razem?"

The question should be IMPOSSIBLE to answer by just looking at the photo!

Return JSON with:
{
  "item_type": "wallet|keys|phone|document|pet|bag|jewelry|glasses|watch|electronics|clothing|book|other",
  "color": "primary color in Polish (czerwony, niebieski, czarny, etc.)",
  "brand": "if visible",
  "model": "if identifiable",
  "text_on_item": "any visible text/numbers/logos",
  "unique_features": ["list of distinctive marks in Polish"],
  "condition": "new|used|damaged",
  "suggested_description": "natural language description in Polish (2-3 sentences)",
  "verification_question": "a question in Polish about INVISIBLE/INTERNAL details that ONLY someone physically holding the item could answer",
  "extracted_data": {
    "name": "if document visible",
    "id_number": "if ID/card visible",
    "phone_number": "if visible",
    "address": "if visible"
  }
}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this found item and extract all information:',
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);
    
    console.log('Image analysis result:', result);
    return result;
  } catch (error) {
    console.error('Error analyzing image:', error);
    throw error;
  }
}

/**
 * Create embedding for text using OpenAI
 */
export async function createEmbedding(text: string): Promise<number[]> {
  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: text,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI Embeddings API error:', error);
      throw new Error(`OpenAI Embeddings API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    return data.data[0].embedding;
  } catch (error) {
    console.error('Error creating embedding:', error);
    throw error;
  }
}

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Find matching items using embeddings
 */
export function findMatches(
  targetEmbedding: number[],
  candidates: Array<{ id: string; embedding: number[]; item: any }>,
  threshold = 0.6
): Array<{ id: string; score: number; item: any }> {
  const matches = candidates
    .map(candidate => ({
      id: candidate.id,
      score: cosineSimilarity(targetEmbedding, candidate.embedding),
      item: candidate.item,
    }))
    .filter(match => match.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10); // Top 10 matches

  return matches;
}

/**
 * Calculate geographical distance between two points (Haversine formula)
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

/**
 * Generate AI suggestions for loss report
 */
export async function generateLossSuggestions(
  itemType: string,
  userDescription: string
): Promise<{ enhanced_description: string; search_tips: string[] }> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You help people describe lost items better. Respond in Polish. Return JSON format.',
          },
          {
            role: 'user',
            content: `Item type: ${itemType}\nUser description: ${userDescription}\n\nEnhance this description and provide search tips. Return JSON:\n{\n  "enhanced_description": "improved 2-3 sentence description in Polish",\n  "search_tips": ["tip1", "tip2", "tip3"]\n}`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API error:', error);
      return {
        enhanced_description: userDescription,
        search_tips: ['Sprawdź w pobliżu miejsca zgubienia', 'Skontaktuj się z lokalną ochroną', 'Sprawdź znaleziska w okolicy'],
      };
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return {
      enhanced_description: userDescription,
      search_tips: ['Sprawdź w pobliżu miejsca zgubienia', 'Skontaktuj się z lokalną ochroną'],
    };
  }
}