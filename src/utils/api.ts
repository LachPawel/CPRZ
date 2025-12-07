/**
 * API Client for FINDX Backend
 */

import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-ed9b570b`;

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
}

async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    console.error('API Error:', data);
    throw new Error(data.error || data.details || 'API request failed');
  }

  return data;
}

export interface ImageAnalysisResult {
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

export interface FoundItem {
  id: string;
  filePath: string;
  itemType: string;
  description: string;
  aiData: ImageAnalysisResult;
  location: { lat: number; lng: number; address?: string };
  foundDate: string;
  finderContact?: string;
  verificationQuestion: string;
  status: string;
  createdAt: string;
  imageUrl?: string;
}

export interface LostItem {
  id: string;
  itemType: string;
  description: string;
  originalDescription: string;
  location: { lat: number; lng: number; address?: string };
  searchRadius: number;
  lostDate: string;
  ownerContact?: string;
  status: string;
  createdAt: string;
}

export interface Match {
  id: string;
  foundItemId: string;
  lostItemId: string;
  similarityScore: number;
  status: string;
  createdAt: string;
  foundItem?: FoundItem;
}

// ============================================
// FOUND ITEMS API
// ============================================

export async function analyzeFoundImage(
  imageData: string,
  fileName: string
): Promise<{ filePath: string; imageUrl: string; analysis: ImageAnalysisResult }> {
  return apiCall('/found/analyze', {
    method: 'POST',
    body: JSON.stringify({ imageData, fileName }),
  });
}

export async function submitFoundItem(data: {
  filePath: string;
  itemType: string;
  description: string;
  aiData: ImageAnalysisResult;
  location: { lat: number; lng: number; address?: string };
  foundDate: string;
  finderContact?: string;
  verificationQuestion: string;
}): Promise<{ itemId: string; matchesCount: number; matches: Array<{ id: string; score: number }> }> {
  return apiCall('/found/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getAllFoundItems(): Promise<{ items: FoundItem[]; count: number }> {
  return apiCall('/found/all', {
    method: 'GET',
  });
}

// ============================================
// LOST ITEMS API
// ============================================

export async function submitLostItem(data: {
  itemType: string;
  description: string;
  location: { lat: number; lng: number; address?: string };
  searchRadius?: number;
  lostDate: string;
  ownerContact?: string;
}): Promise<{
  itemId: string;
  suggestions: { enhanced_description: string; search_tips: string[] };
  matchesCount: number;
  matches: Array<{ id: string; score: number }>;
}> {
  return apiCall('/lost/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getLostItemMatches(lostItemId: string): Promise<{ matches: Match[] }> {
  return apiCall(`/lost/${lostItemId}/matches`, {
    method: 'GET',
  });
}

// ============================================
// VERIFICATION API
// ============================================

export async function verifyOwnership(
  matchId: string,
  answer: string
): Promise<{ verified: boolean; finderContact?: string; verificationQuestion: string }> {
  return apiCall('/verify', {
    method: 'POST',
    body: JSON.stringify({ matchId, answer }),
  });
}

// ============================================
// HEALTH CHECK
// ============================================

export async function healthCheck(): Promise<{ status: string }> {
  return apiCall('/health', {
    method: 'GET',
  });
}
