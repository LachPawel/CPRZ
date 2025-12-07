/**
 * Agresywna kompresja obrazów dla minimalizacji użycia pamięci
 * Cel: < 100KB, wymiary < 640px
 */

export interface CompressedImage {
  objectUrl: string; // URL.createObjectURL() - memory efficient
  base64: string; // Tylko dla API calls
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
}

/**
 * Kompresuje obraz agresywnie do ~100KB
 */
export async function compressImage(file: File): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    
    img.onload = () => {
      // Cleanup original objectUrl
      URL.revokeObjectURL(objectUrl);
      
      // Oblicz nowe wymiary zachowując aspect ratio
      let { width, height } = img;
      const maxDimension = 640;
      
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = (height / width) * maxDimension;
          width = maxDimension;
        } else {
          width = (width / height) * maxDimension;
          height = maxDimension;
        }
      }
      
      // Stwórz canvas do kompresji
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Canvas context not available'));
        return;
      }
      
      // Rysuj obraz
      ctx.drawImage(img, 0, 0, width, height);
      
      // Kompresuj iteracyjnie aż osiągniemy < 100KB
      let quality = 0.85;
      let compressedBlob: Blob | null = null;
      
      const tryCompress = (q: number) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Compression failed'));
              return;
            }
            
            // Jeśli < 100KB lub jakość już minimalna, akceptuj
            if (blob.size < 100000 || q <= 0.3) {
              compressedBlob = blob;
              const compressedObjectUrl = URL.createObjectURL(blob);
              
              // Konwertuj do base64 tylko dla API
              const reader = new FileReader();
              reader.onloadend = () => {
                resolve({
                  objectUrl: compressedObjectUrl,
                  base64: reader.result as string,
                  blob,
                  originalSize: file.size,
                  compressedSize: blob.size,
                  width,
                  height,
                });
              };
              reader.readAsDataURL(blob);
            } else {
              // Spróbuj z niższą jakością
              tryCompress(q - 0.1);
            }
          },
          'image/jpeg',
          q
        );
      };
      
      tryCompress(quality);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    
    img.src = objectUrl;
  });
}

/**
 * Cleanup funkcja - musi być wywołana gdy objectUrl nie jest już potrzebny
 */
export function revokeImageUrl(url: string) {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Format size helper
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
