const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DIMENSION = 800;
const JPEG_QUALITY = 0.8;

/**
 * Validates, resizes (max 800x800), and compresses an uploaded image File into a JPEG Base64 Data URL.
 */
export function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      reject(new Error('Unsupported format. Please upload a PNG, JPG, JPEG, or WebP image.'));
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('Image file is too large. Maximum allowed size is 10 MB.'));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Failed to read image file. Please try another file.'));
    };

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => {
        reject(new Error('Could not decode image. Please upload a valid image file.'));
      };

      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width || 1, img.height || 1));
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering is unavailable in this browser.'));
          return;
        }

        // Fill white background so transparent PNGs convert cleanly to JPEG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        const base64Part = dataUrl.split(',')[1] || '';
        const sizeKB = Math.max(1, Math.round((base64Part.length * 3) / 4 / 1024));

        resolve({ dataUrl, sizeKB });
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}
