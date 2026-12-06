import { APP_CONFIG } from '../config'

/**
 * Compresses an uploaded image file client-side into a crisp WebP/JPEG data URL
 * small enough to live comfortably inside a Firestore document on Firebase's
 * free Spark plan (no Storage bucket or billing required).
 */
export async function compressPhotoForFirestore(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).')
  }

  const bitmap = await loadImage(file)
  const maxDimension = 960
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Could not initialize image canvas.')
  }

  ctx.drawImage(bitmap, 0, 0, width, height)

  const formats: Array<{ mime: string; quality: number }> = [
    { mime: 'image/webp', quality: 0.78 },
    { mime: 'image/webp', quality: 0.62 },
    { mime: 'image/jpeg', quality: 0.74 },
    { mime: 'image/jpeg', quality: 0.56 },
  ]

  for (const { mime, quality } of formats) {
    const dataUrl = canvas.toDataURL(mime, quality)
    if (dataUrl.length <= APP_CONFIG.maxPhotoChars) {
      return dataUrl
    }
  }

  // Fallback: downscale further if the photo is unusually complex.
  canvas.width = Math.round(width * 0.65)
  canvas.height = Math.round(height * 0.65)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const fallback = canvas.toDataURL('image/jpeg', 0.6)
  if (fallback.length > APP_CONFIG.maxPhotoChars) {
    throw new Error('Photo is still too large after compression. Try a simpler image.')
  }
  return fallback
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read that image file.'))
    }
    img.src = url
  })
}
