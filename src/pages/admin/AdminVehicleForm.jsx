import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GripVertical, Upload, X } from 'lucide-react'
import { useVehicles } from '../../context/VehicleContext'
import { useToast } from '../../context/ToastContext'
import { useLanguage } from '../../i18n/LanguageContext'
import { MEDIA_LIMITS } from '../../lib/config'
import { getVehicleImages } from '../../lib/vehicleMedia'
import { Seo } from '../../components/Seo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const MAX_IMAGES = 12
const FUEL_OPTIONS = ['petrol', 'diesel', 'hybrid', 'electric']

const emptyForm = {
  name: '',
  brand: '',
  category: 'new',
  price: '',
  year: new Date().getFullYear(),
  registrationMonth: 1,
  mileage: 0,
  power: '',
  fuel: 'petrol',
  transmission: '',
  previousOwners: 1,
  engine: '',
  location: 'Paris',
  image: '',
  images: [],
  video: '',
  description: '',
  specs: [],
  featured: false,
}

function SectionTitle({ children }) {
  return (
    <h2 className="border-b border-border/70 pb-2 text-base font-bold text-foreground sm:text-lg">
      {children}
    </h2>
  )
}

export default function AdminVehicleForm({ initialData = null, editingId: propEditingId = null, onSaved = null }) {
  const { addVehicle, updateVehicle } = useVehicles()
  const { toast } = useToast()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => {
    if (!initialData) return emptyForm
    const images = getVehicleImages(initialData)
    return {
      ...emptyForm,
      ...initialData,
      images,
      image: images[0] || '',
      fuel: initialData.fuel || emptyForm.fuel,
      previousOwners: initialData.previousOwners ?? emptyForm.previousOwners,
      registrationMonth: initialData.registrationMonth ?? emptyForm.registrationMonth,
    }
  })
  const [specInput, setSpecInput] = useState('')
  const [videoPreview, setVideoPreview] = useState(() => initialData?.video || '')
  const [editingId, setEditingId] = useState(propEditingId)
  const [uploading, setUploading] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [dragIndex, setDragIndex] = useState(null)
  const [dropIndex, setDropIndex] = useState(null)

  const gallery = getVehicleImages(form)

  const fieldClass = 'w-full rounded-[6px] border border-border bg-background px-4 py-3 text-foreground placeholder-text-soft'
  const labelClass = 'mb-2 block text-sm font-semibold text-foreground'

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    const val = type === 'checkbox' ? checked : value
    setForm((current) => ({ ...current, [name]: val }))
  }

  const addImageUrl = (url) => {
    setForm((current) => {
      const images = [...getVehicleImages(current), url].slice(0, MAX_IMAGES)
      return { ...current, images, image: images[0] || '' }
    })
  }

  const removeImage = (index) => {
    setForm((current) => {
      const images = getVehicleImages(current).filter((_, itemIndex) => itemIndex !== index)
      return { ...current, images, image: images[0] || '' }
    })
  }

  const reorderImages = (fromIndex, toIndex) => {
    if (fromIndex === toIndex) return
    setForm((current) => {
      const images = [...getVehicleImages(current)]
      const [moved] = images.splice(fromIndex, 1)
      images.splice(toIndex, 0, moved)
      return { ...current, images, image: images[0] || '' }
    })
  }

  const setCoverPhoto = (index) => {
    reorderImages(index, 0)
  }

  const resolveImageUrl = async (file) => {
    if (file.size > MEDIA_LIMITS.imageBytes) {
      toast(t('admin.mediaTooLarge'), 'danger')
      return null
    }
    try {
      const { default: supabaseClient } = await import('../../lib/supabaseClient')
      if (supabaseClient) {
        const { uploadVehicleImage } = await import('../../lib/supabaseStorage')
        return await uploadVehicleImage(file)
      }
    } catch {
      // fallback to base64
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (event) => resolve(event.target?.result || null)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const resolveVideoUrl = async (file) => {
    if (file.size > MEDIA_LIMITS.videoBytes) {
      toast(t('admin.mediaTooLarge'), 'danger')
      return null
    }
    try {
      const { default: supabaseClient } = await import('../../lib/supabaseClient')
      if (supabaseClient) {
        const { uploadVehicleVideo } = await import('../../lib/supabaseStorage')
        return await uploadVehicleVideo(file)
      }
    } catch {
      // fallback to base64 when Supabase upload fails
    }
    if (file.size > MEDIA_LIMITS.videoBytesLocal) {
      toast(t('admin.mediaTooLarge'), 'danger')
      return null
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (event) => resolve(event.target?.result || null)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const handleVideoFile = async (file) => {
    if (!file) return
    setUploadingVideo(true)
    try {
      const url = await resolveVideoUrl(file)
      if (!url) return
      setForm((current) => ({ ...current, video: url }))
      setVideoPreview(url)
    } finally {
      setUploadingVideo(false)
    }
  }

  const handleImageFiles = async (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    const remaining = MAX_IMAGES - gallery.length
    if (remaining <= 0) {
      toast(t('admin.maxPhotos'), 'danger')
      return
    }
    setUploading(true)
    try {
      const urls = []
      for (const file of files.slice(0, remaining)) {
        const url = await resolveImageUrl(file)
        if (url) urls.push(url)
      }
      setForm((current) => {
        const images = [...getVehicleImages(current), ...urls].slice(0, MAX_IMAGES)
        return { ...current, images, image: images[0] || '' }
      })
    } finally {
      setUploading(false)
    }
  }

  const addSpec = () => {
    if (!specInput.trim()) return
    setForm((current) => ({ ...current, specs: [...current.specs, specInput.trim()] }))
    setSpecInput('')
  }

  const resetForm = () => {
    setForm(emptyForm)
    setVideoPreview('')
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const images = getVehicleImages(form)
    if (!form.name || !form.brand || !form.price || (!images.length && !form.video)) {
      toast(t('admin.fillRequired'), 'danger')
      return
    }
    const payload = {
      ...form,
      images,
      image: images[0] || '',
      price: Number(form.price),
      mileage: Number(form.mileage) || 0,
      year: Number(form.year) || new Date().getFullYear(),
      registrationMonth: Number(form.registrationMonth) || 1,
      previousOwners: Number(form.previousOwners) || 0,
      fuel: form.fuel || 'petrol',
      status: form.category,
      featured: form.featured || false,
    }
    if (editingId) {
      const result = await updateVehicle(editingId, payload)
      if (result && result.ok === false) {
        toast(t('common.error'), 'danger')
        return
      }
    } else {
      const result = await addVehicle({ ...payload, featured: false })
      if (result && result.ok === false) {
        toast(t('common.error'), 'danger')
        return
      }
    }
    toast(t('admin.saved'), 'success')
    if (typeof onSaved === 'function') {
      onSaved()
    } else {
      navigate('/admin/vehicles')
    }
  }

  const inputId = useMemo(() => ({ name: 'admin-vehicle-name', brand: 'admin-vehicle-brand' }), [])

  return (
    <div data-reveal>
      <Seo title={t('admin.addNewVehicle')} />
      <div className="mt-4 rounded-[6px] border border-border bg-card/60 p-4 sm:mt-8 sm:p-6 md:p-8">
        <h1 className="mb-6 text-xl font-bold text-foreground sm:text-2xl">{editingId ? t('admin.editVehicle') : t('admin.addNewVehicle')}</h1>
        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="space-y-4">
            <SectionTitle>{t('admin.sectionMedia')}</SectionTitle>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">{t('admin.photo')}</p>
              <p className="text-sm text-muted-foreground">{t('admin.photosHint')}</p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border-2 border-dashed border-primary/50 bg-primary/5 px-6 py-8 hover:bg-primary/10">
                <Upload size={20} className="text-primary" />
                <span className="text-sm text-muted-foreground">
                  {uploading ? t('common.loading') : t('admin.clickToUpload')}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={(event) => {
                    handleImageFiles(event.target.files)
                    event.target.value = ''
                  }}
                  className="hidden"
                />
              </label>
              {gallery.length ? (
                <>
                  {gallery.length > 1 ? (
                    <p className="text-xs text-muted-foreground">{t('admin.photosReorderHint')}</p>
                  ) : null}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {gallery.map((src, index) => (
                      <div
                        key={`${src}-${index}`}
                        draggable
                        onDragStart={() => setDragIndex(index)}
                        onDragOver={(event) => {
                          event.preventDefault()
                          setDropIndex(index)
                        }}
                        onDrop={(event) => {
                          event.preventDefault()
                          if (dragIndex !== null) reorderImages(dragIndex, index)
                          setDragIndex(null)
                          setDropIndex(null)
                        }}
                        onDragEnd={() => {
                          setDragIndex(null)
                          setDropIndex(null)
                        }}
                        className={cn(
                          'group relative cursor-grab rounded-[6px] border border-transparent active:cursor-grabbing',
                          dragIndex === index && 'opacity-50',
                          dropIndex === index && dragIndex !== null && dragIndex !== index && 'border-primary ring-2 ring-primary/30',
                        )}
                      >
                        <img src={src} alt="" draggable={false} className="h-24 w-full rounded-[6px] object-cover" />
                        <span className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-[6px] bg-background/85 text-muted-foreground">
                          <GripVertical size={14} aria-hidden="true" />
                        </span>
                        {index === 0 ? (
                          <span className="absolute bottom-1 left-1 rounded-[6px] bg-background/80 px-1.5 py-0.5 text-[10px] font-medium">
                            {t('admin.coverPhoto')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCoverPhoto(index)}
                            className="absolute bottom-1 left-1 rounded-[6px] bg-background/90 px-1.5 py-0.5 text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                          >
                            {t('admin.setAsCover')}
                          </button>
                        )}
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon-xs"
                          className="absolute right-1 top-1"
                          onClick={() => removeImage(index)}
                          aria-label={t('common.remove')}
                        >
                          <X />
                        </Button>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <div className="space-y-3 border-t border-border/70 pt-6">
              <p className="text-sm font-semibold text-foreground">{t('admin.video')}</p>
              <p className="text-sm text-muted-foreground">{t('admin.videoHint')}</p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border-2 border-dashed border-primary/50 bg-primary/5 px-6 py-8 hover:bg-primary/10">
                <Upload size={20} className="text-primary" />
                <span className="text-sm text-muted-foreground">
                  {uploadingVideo ? t('common.loading') : t('admin.clickToUploadVideo')}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  disabled={uploadingVideo}
                  onChange={(event) => {
                    handleVideoFile(event.target.files?.[0])
                    event.target.value = ''
                  }}
                  className="hidden"
                />
              </label>
              {videoPreview ? (
                <div className="relative max-w-md">
                  <video src={videoPreview} controls className="aspect-video w-full rounded-[6px] bg-black object-cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-xs"
                    className="absolute right-2 top-2"
                    onClick={() => {
                      setVideoPreview('')
                      setForm((current) => ({ ...current, video: '' }))
                    }}
                    aria-label={t('admin.removeVideo')}
                  >
                    <X />
                  </Button>
                </div>
              ) : null}
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle>{t('admin.sectionListing')}</SectionTitle>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor={inputId.name} className={labelClass}>{t('admin.vehicleName')} *</label>
                <input id={inputId.name} name="name" value={form.name} onChange={handleChange} className={fieldClass} required />
              </div>
              <div>
                <label htmlFor={inputId.brand} className={labelClass}>{t('admin.brand')} *</label>
                <input id={inputId.brand} name="brand" value={form.brand} onChange={handleChange} className={fieldClass} required />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="admin-category" className={labelClass}>{t('admin.category')} *</label>
                <select id="admin-category" name="category" value={form.category} onChange={handleChange} className={fieldClass}>
                  <option value="new">{t('admin.newVehicles')}</option>
                  <option value="used">{t('admin.usedVehicles')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="admin-price" className={labelClass}>{t('admin.price')} (€) *</label>
                <input id="admin-price" name="price" type="number" value={form.price} onChange={handleChange} className={fieldClass} required />
              </div>
            </div>
            <div>
              <label htmlFor="admin-description" className={labelClass}>{t('admin.description')}</label>
              <textarea id="admin-description" name="description" value={form.description} onChange={handleChange} className={fieldClass} rows={4} />
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle>{t('admin.sectionKeySpecs')}</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="admin-mileage" className={labelClass}>{t('admin.mileage')}</label>
                <input id="admin-mileage" name="mileage" type="number" value={form.mileage} onChange={handleChange} className={fieldClass} />
              </div>
              <div>
                <label htmlFor="admin-power" className={labelClass}>{t('admin.power')}</label>
                <input id="admin-power" name="power" value={form.power} onChange={handleChange} className={fieldClass} placeholder="197 ch" />
              </div>
              <div>
                <label htmlFor="admin-fuel" className={labelClass}>{t('admin.fuel')}</label>
                <select id="admin-fuel" name="fuel" value={form.fuel} onChange={handleChange} className={fieldClass}>
                  {FUEL_OPTIONS.map((option) => (
                    <option key={option} value={option}>{t(`vehicle.fuel${option.charAt(0).toUpperCase()}${option.slice(1)}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="admin-transmission" className={labelClass}>{t('admin.transmission')}</label>
                <input id="admin-transmission" name="transmission" value={form.transmission} onChange={handleChange} className={fieldClass} />
              </div>
              <div>
                <label htmlFor="admin-year" className={labelClass}>{t('admin.registrationYear')}</label>
                <input id="admin-year" name="year" type="number" value={form.year} onChange={handleChange} className={fieldClass} />
              </div>
              <div>
                <label htmlFor="admin-registration-month" className={labelClass}>{t('admin.registrationMonth')}</label>
                <select id="admin-registration-month" name="registrationMonth" value={form.registrationMonth} onChange={handleChange} className={fieldClass}>
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
                    <option key={month} value={month}>{String(month).padStart(2, '0')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="admin-previous-owners" className={labelClass}>{t('admin.previousOwners')}</label>
                <input id="admin-previous-owners" name="previousOwners" type="number" min="0" value={form.previousOwners} onChange={handleChange} className={fieldClass} />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle>{t('admin.sectionTechnical')}</SectionTitle>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="admin-engine" className={labelClass}>{t('admin.displacement')}</label>
                <input id="admin-engine" name="engine" value={form.engine} onChange={handleChange} className={fieldClass} placeholder="1993 ccm" />
              </div>
              <div>
                <label htmlFor="admin-location" className={labelClass}>{t('admin.location')}</label>
                <input id="admin-location" name="location" value={form.location} onChange={handleChange} className={fieldClass} />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle>{t('admin.sectionFeatures')}</SectionTitle>
            <p className="text-sm text-muted-foreground">{t('admin.featuresHint')}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="admin-spec"
                value={specInput}
                onChange={(event) => setSpecInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    addSpec()
                  }
                }}
                className={`flex-1 ${fieldClass}`}
                placeholder={t('admin.featurePlaceholder')}
              />
              <Button type="button" onClick={addSpec} className="sm:shrink-0">{t('admin.addFeature')}</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.specs.map((spec, index) => (
                <div key={`${spec}-${index}`} className="flex items-center gap-2 rounded-[6px] bg-primary/20 px-3 py-2">
                  <span className="text-sm text-foreground">{spec}</span>
                  <button type="button" onClick={() => setForm((current) => ({ ...current, specs: current.specs.filter((_, i) => i !== index) }))} aria-label={t('common.remove')}>
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="submit" className="flex-1">
              {editingId ? t('admin.update') : t('admin.publish')}
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                {t('common.cancel')}
              </Button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  )
}
