import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import * as ai from "./ai_service.tsx";
import { createClient } from "npm:@supabase/supabase-js@2.39.3";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Create storage bucket on startup
async function initializeStorage() {
  const bucketName = 'make-ed9b570b-findx-images';
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      console.log('Creating storage bucket:', bucketName);
      const { error } = await supabase.storage.createBucket(bucketName, {
        public: false,
        fileSizeLimit: 10485760, // 10MB
      });
      if (error) {
        console.error('Error creating bucket:', error);
      } else {
        console.log('Storage bucket created successfully');
      }
    } else {
      console.log('Storage bucket already exists');
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

initializeStorage();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-ed9b570b/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================
// FOUND ITEMS ENDPOINTS
// ============================================

/**
 * Upload and analyze found item image
 */
app.post("/make-server-ed9b570b/found/analyze", async (c) => {
  try {
    const { imageData, fileName } = await c.req.json();
    
    if (!imageData) {
      return c.json({ error: 'No image data provided' }, 400);
    }

    console.log('Uploading image to storage...');
    
    // Sanitize filename - remove Polish characters, spaces, and special chars
    const sanitizeFilename = (name: string): string => {
      return name
        .normalize('NFD') // Decompose combined characters
        .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
        .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (char) => {
          // Polish characters map
          const map: Record<string, string> = {
            'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n',
            'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z',
            'Ą': 'A', 'Ć': 'C', 'Ę': 'E', 'Ł': 'L', 'Ń': 'N',
            'Ó': 'O', 'Ś': 'S', 'Ź': 'Z', 'Ż': 'Z'
          };
          return map[char] || char;
        })
        .replace(/\s+/g, '-') // Replace spaces with dashes
        .replace(/[^a-zA-Z0-9._-]/g, '') // Remove other special chars
        .toLowerCase();
    };
    
    const sanitizedFileName = sanitizeFilename(fileName || 'image.jpg');
    
    // Upload to Supabase Storage
    const bucketName = 'make-ed9b570b-findx-images';
    const filePath = `found/${Date.now()}-${sanitizedFileName}`;
    
    console.log('Sanitized file path:', filePath);
    
    // Convert base64 to blob
    const base64Data = imageData.split(',')[1] || imageData;
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, binaryData, {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return c.json({ error: `Upload failed: ${uploadError.message}` }, 500);
    }

    console.log('Image uploaded, creating signed URL...');

    // Get signed URL for AI analysis
    const { data: urlData, error: urlError } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, 3600); // 1 hour expiry

    if (urlError || !urlData) {
      console.error('URL generation error:', urlError);
      return c.json({ error: 'Failed to generate URL' }, 500);
    }

    console.log('Analyzing image with AI...');

    // Analyze image with AI
    const analysis = await ai.analyzeImage(urlData.signedUrl);

    console.log('Analysis complete:', analysis);

    return c.json({
      success: true,
      filePath,
      imageUrl: urlData.signedUrl,
      analysis,
    });
  } catch (error: any) {
    console.error('Error in /found/analyze:', error);
    return c.json({ 
      error: 'Failed to analyze image',
      details: error?.message || String(error),
    }, 500);
  }
});

/**
 * Submit found item report
 */
app.post("/make-server-ed9b570b/found/submit", async (c) => {
  try {
    const body = await c.req.json();
    const {
      filePath,
      itemType,
      description,
      aiData,
      location,
      foundDate,
      finderContact,
      verificationQuestion,
    } = body;

    if (!description || !location) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    console.log('Creating embedding for found item...');

    // Create embedding for description
    const fullText = `${itemType} ${description} ${aiData?.color || ''} ${aiData?.brand || ''} ${aiData?.unique_features?.join(' ') || ''}`;
    const embedding = await ai.createEmbedding(fullText);

    // Generate unique ID
    const id = crypto.randomUUID();

    // Store in KV
    const foundItem = {
      id,
      filePath,
      itemType,
      description,
      aiData,
      embedding,
      location,
      foundDate,
      finderContact,
      verificationQuestion,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`found_item:${id}`, foundItem);

    console.log('Found item stored, checking for matches...');

    // Check for potential matches with lost items
    const lostItems = await kv.getByPrefix('lost_item:');
    const matches = ai.findMatches(
      embedding,
      lostItems.map(item => ({
        id: item.id,
        embedding: item.embedding,
        item,
      })),
      0.65 // 65% similarity threshold
    );

    // Store matches
    for (const match of matches) {
      const matchId = crypto.randomUUID();
      await kv.set(`match:${matchId}`, {
        id: matchId,
        foundItemId: id,
        lostItemId: match.id,
        similarityScore: Math.round(match.score * 100),
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }

    console.log(`Found item submitted. Found ${matches.length} potential matches.`);

    return c.json({
      success: true,
      itemId: id,
      matchesCount: matches.length,
      matches: matches.map(m => ({
        id: m.id,
        score: Math.round(m.score * 100),
      })),
    });
  } catch (error: any) {
    console.error('Error in /found/submit:', error);
    return c.json({ 
      error: 'Failed to submit found item',
      details: error?.message || String(error),
    }, 500);
  }
});

/**
 * Get all found items
 */
app.get("/make-server-ed9b570b/found/all", async (c) => {
  try {
    const foundItems = await kv.getByPrefix('found_item:');
    
    // Get signed URLs for images
    const bucketName = 'make-ed9b570b-findx-images';
    const itemsWithUrls = await Promise.all(
      foundItems.map(async (item) => {
        if (item.filePath) {
          const { data } = await supabase.storage
            .from(bucketName)
            .createSignedUrl(item.filePath, 3600);
          
          return {
            ...item,
            imageUrl: data?.signedUrl,
          };
        }
        return item;
      })
    );

    return c.json({
      success: true,
      items: itemsWithUrls,
      count: itemsWithUrls.length,
    });
  } catch (error: any) {
    console.error('Error in /found/all:', error);
    return c.json({ 
      error: 'Failed to fetch found items',
      details: error?.message || String(error),
    }, 500);
  }
});

// ============================================
// LOST ITEMS ENDPOINTS
// ============================================

/**
 * Submit lost item report
 */
app.post("/make-server-ed9b570b/lost/submit", async (c) => {
  try {
    const body = await c.req.json();
    const {
      itemType,
      description,
      location,
      searchRadius,
      lostDate,
      ownerContact,
    } = body;

    if (!itemType || !description || !location) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    console.log('Creating embedding for lost item...');

    // Get AI suggestions
    const suggestions = await ai.generateLossSuggestions(itemType, description);

    // Create embedding
    const embedding = await ai.createEmbedding(suggestions.enhanced_description);

    // Generate unique ID
    const id = crypto.randomUUID();

    // Store in KV
    const lostItem = {
      id,
      itemType,
      description: suggestions.enhanced_description,
      originalDescription: description,
      embedding,
      location,
      searchRadius: searchRadius || 5,
      lostDate,
      ownerContact,
      status: 'searching',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`lost_item:${id}`, lostItem);

    console.log('Lost item stored, searching for matches...');

    // Search for matches in found items
    const foundItems = await kv.getByPrefix('found_item:');
    const matches = ai.findMatches(
      embedding,
      foundItems.map(item => ({
        id: item.id,
        embedding: item.embedding,
        item,
      })),
      0.65
    );

    // Filter by location proximity if coordinates available
    const filteredMatches = matches.filter(match => {
      if (!match.item.location?.lat || !location?.lat) return true;
      
      const distance = ai.calculateDistance(
        location.lat,
        location.lng,
        match.item.location.lat,
        match.item.location.lng
      );
      
      return distance <= (searchRadius || 5);
    });

    // Store matches
    for (const match of filteredMatches) {
      const matchId = crypto.randomUUID();
      await kv.set(`match:${matchId}`, {
        id: matchId,
        foundItemId: match.id,
        lostItemId: id,
        similarityScore: Math.round(match.score * 100),
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }

    console.log(`Lost item submitted. Found ${filteredMatches.length} potential matches.`);

    return c.json({
      success: true,
      itemId: id,
      suggestions,
      matchesCount: filteredMatches.length,
      matches: filteredMatches.map(m => ({
        id: m.id,
        score: Math.round(m.score * 100),
      })),
    });
  } catch (error: any) {
    console.error('Error in /lost/submit:', error);
    return c.json({ 
      error: 'Failed to submit lost item',
      details: error?.message || String(error),
    }, 500);
  }
});

/**
 * Get matches for a lost item
 */
app.get("/make-server-ed9b570b/lost/:id/matches", async (c) => {
  try {
    const lostItemId = c.req.param('id');
    
    // Get all matches for this lost item
    const allMatches = await kv.getByPrefix('match:');
    const itemMatches = allMatches.filter(m => m.lostItemId === lostItemId);

    // Get found items details
    const bucketName = 'make-ed9b570b-findx-images';
    const matchesWithDetails = await Promise.all(
      itemMatches.map(async (match) => {
        const foundItem = await kv.get(`found_item:${match.foundItemId}`);
        
        if (foundItem && foundItem.filePath) {
          const { data } = await supabase.storage
            .from(bucketName)
            .createSignedUrl(foundItem.filePath, 3600);
          
          return {
            ...match,
            foundItem: {
              ...foundItem,
              imageUrl: data?.signedUrl,
            },
          };
        }
        
        return {
          ...match,
          foundItem,
        };
      })
    );

    return c.json({
      success: true,
      matches: matchesWithDetails.sort((a, b) => b.similarityScore - a.similarityScore),
    });
  } catch (error: any) {
    console.error('Error in /lost/:id/matches:', error);
    return c.json({ 
      error: 'Failed to fetch matches',
      details: error?.message || String(error),
    }, 500);
  }
});

/**
 * Verify ownership with answer
 */
app.post("/make-server-ed9b570b/verify", async (c) => {
  try {
    const { matchId, answer } = await c.req.json();
    
    if (!matchId || !answer) {
      return c.json({ error: 'Missing matchId or answer' }, 400);
    }

    const match = await kv.get(`match:${matchId}`);
    
    if (!match) {
      return c.json({ error: 'Match not found' }, 404);
    }

    const foundItem = await kv.get(`found_item:${match.foundItemId}`);
    
    if (!foundItem) {
      return c.json({ error: 'Found item not found' }, 404);
    }

    // Here you would implement verification logic
    // For now, we'll just return the finder's contact if verification passes
    
    return c.json({
      success: true,
      verified: true,
      finderContact: foundItem.finderContact,
      verificationQuestion: foundItem.verificationQuestion,
    });
  } catch (error: any) {
    console.error('Error in /verify:', error);
    return c.json({ 
      error: 'Verification failed',
      details: error?.message || String(error),
    }, 500);
  }
});

Deno.serve(app.fetch);