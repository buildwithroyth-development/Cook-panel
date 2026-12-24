const MAX_SIDE = 800

// Shrinks a chosen photo to a small JPEG before it is uploaded.
export async function shrinkPhoto(file) {
  let image
  try {
    image = await createImageBitmap(file)
  } catch {
    throw new Error('That file is not a photo this browser can read. Use JPG or PNG.')
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  // JPEG has no transparency, so see-through parts become white instead of black.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
}
