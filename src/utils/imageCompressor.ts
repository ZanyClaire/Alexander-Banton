/**
 * Client-side screenshot resizer & compressor for Owner Studio drag-and-drop uploads.
 * Guarantees generated data URIs stay cleanly within Firestore's document size ceiling.
 */
const MAX_DIMENSION = 900;
const MAX_DATA_URI_LENGTH = 128000;

export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to decode selected image.'));
    image.src = rawDataUrl;
  });

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height, 1));
  let width = Math.max(1, Math.round(img.width * scale));
  let height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image processing.');
  }

  const qualities = [0.78, 0.66, 0.54, 0.42];
  for (let pass = 0; pass < 2; pass++) {
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualities) {
      const encoded = canvas.toDataURL('image/jpeg', quality);
      if (encoded.length <= MAX_DATA_URI_LENGTH) {
        return encoded;
      }
    }

    // Shrink dimensions further if image is highly detailed
    width = Math.max(320, Math.round(width * 0.72));
    height = Math.max(200, Math.round(height * 0.72));
  }

  throw new Error('Image is too large even after compression. Try a smaller screenshot.');
}
