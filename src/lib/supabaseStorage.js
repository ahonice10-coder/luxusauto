import supabase from './supabaseClient'

const MAX_IMAGE_DIMENSION = 1600
const IMAGE_QUALITY = 0.84

async function decodeImage(file) {
  if ('createImageBitmap' in window) {
    return createImageBitmap(file)
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = objectUrl
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export async function optimizeVehicleImageFile(file) {
  if (!file?.type?.startsWith('image/') || /(?:svg|gif)$/i.test(file.type)) {
    return file
  }

  let source
  try {
    source = await decodeImage(file)
    const sourceWidth = source.naturalWidth || source.width
    const sourceHeight = source.naturalHeight || source.height
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(sourceWidth, sourceHeight))
    const width = Math.max(1, Math.round(sourceWidth * scale))
    const height = Math.max(1, Math.round(sourceHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) return file
    context.drawImage(source, 0, 0, width, height)

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/webp', IMAGE_QUALITY)
    })
    if (!blob) return file

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'vehicle'
    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: file.lastModified,
    })
  } catch {
    return file
  } finally {
    if (source && typeof source.close === 'function') source.close()
  }
}

async function uploadToVehiclesBucket(file, folder) {
  if (!supabase) throw new Error('Supabase client not configured')
  const bucket = 'vehicles'
  const fileExt = file.name.split('.').pop() || 'bin'
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`
  const path = `${folder}/${fileName}`

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type || undefined,
  })
  if (error) throw error

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path)
  return publicData.publicUrl
}

export async function uploadVehicleImage(file) {
  const optimized = await optimizeVehicleImageFile(file)
  return uploadToVehiclesBucket(optimized, 'images')
}

export async function uploadVehicleVideo(file) {
  return uploadToVehiclesBucket(file, 'videos')
}

export default { uploadVehicleImage, uploadVehicleVideo }
