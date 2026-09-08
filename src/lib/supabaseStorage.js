import supabase from './supabaseClient'

async function uploadToVehiclesBucket(file, folder) {
  if (!supabase) throw new Error('Supabase client not configured')
  const bucket = 'vehicles'
  const fileExt = file.name.split('.').pop() || 'bin'
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`
  const path = `${folder}/${fileName}`

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  })
  if (error) throw error

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path)
  return publicData.publicUrl
}

export async function uploadVehicleImage(file) {
  return uploadToVehiclesBucket(file, 'images')
}

export async function uploadVehicleVideo(file) {
  return uploadToVehiclesBucket(file, 'videos')
}

export default { uploadVehicleImage, uploadVehicleVideo }
