import { useState } from 'react'
import { doctorService } from '../services/api'
import { useLang } from '../context/LanguageContext'
import toast from 'react-hot-toast'
import { X, Stethoscope, AlertCircle } from 'lucide-react'

const INITIAL = {
  name: '', specialization: '', location: '',
  pincode: '', phone: '', email: '', bio: '', available: true,
}

const SPECIALIZATIONS = [
  'General Physician', 'Pediatrics', 'Gynecology', 'Orthopedics',
  'Cardiology', 'Dermatology', 'ENT', 'Ophthalmology',
  'Psychiatry', 'Dentistry', 'Neurology', 'Other',
]

export default function AddDoctorModal({ onClose, onSuccess }) {
  const [form, setForm]       = useState(INITIAL)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})
  const { t } = useLang()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())           e.name = t('doctors.modal.nameRequired')
    if (!form.specialization.trim()) e.specialization = t('doctors.modal.specializationRequired')
    if (!form.location.trim())       e.location = t('doctors.modal.locationRequired')
    if (!/^[1-9][0-9]{5}$/.test(form.pincode)) e.pincode = t('doctors.modal.pincodeInvalid')
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const { data } = await doctorService.create(form)
      toast.success(`${data.name} ${t('doctors.modal.success')}`)
      onSuccess(data)
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || t('doctors.modal.failed')
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-forest-100 rounded-lg flex items-center justify-center">
              <Stethoscope size={16} className="text-forest-700" />
            </div>
            <h2 className="font-display text-lg text-gray-900">{t('doctors.modal.title')}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-stone-100 flex items-center justify-center transition-colors text-stone-400 hover:text-stone-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Name */}
          <div>
            <label className="input-label">{t('doctors.modal.fullName')} *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder={t('doctors.modal.fullNamePlaceholder')}
              className={`input-field ${errors.name ? 'border-red-300 ring-1 ring-red-200' : ''}`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={11} />{errors.name}
              </p>
            )}
          </div>

          {/* Specialization */}
          <div>
            <label className="input-label">{t('doctors.modal.specialization')} *</label>
            <select
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              className={`input-field ${errors.specialization ? 'border-red-300 ring-1 ring-red-200' : ''}`}
            >
              <option value="">{t('doctors.modal.specializationPlaceholder')}</option>
              {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.specialization && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={11} />{errors.specialization}
              </p>
            )}
          </div>

          {/* Location + Pincode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">{t('doctors.modal.location')} *</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder={t('doctors.modal.locationPlaceholder')}
                className={`input-field ${errors.location ? 'border-red-300 ring-1 ring-red-200' : ''}`}
              />
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
            </div>
            <div>
              <label className="input-label">{t('doctors.modal.pincode')} *</label>
              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                placeholder={t('doctors.modal.pincodePlaceholder')}
                maxLength={6}
                className={`input-field ${errors.pincode ? 'border-red-300 ring-1 ring-red-200' : ''}`}
              />
              {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
            </div>
          </div>

          {/* Phone + Email */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">{t('doctors.modal.phone')}</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder={t('doctors.modal.phonePlaceholder')}
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">{t('doctors.modal.email')}</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder={t('doctors.modal.emailPlaceholder')}
                className="input-field"
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="input-label">{t('doctors.modal.bio')}</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              placeholder={t('doctors.modal.bioPlaceholder')}
              className="input-field resize-none"
            />
          </div>

          {/* Available toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-stone-200 peer-checked:bg-forest-600 rounded-full transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-sm text-stone-600">{t('doctors.modal.availableToggle')}</span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 justify-center"
              disabled={loading}
            >
              {t('doctors.modal.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 justify-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('doctors.modal.saving')}</>
              ) : t('doctors.modal.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())           e.name = 'Name is required'
    if (!form.specialization.trim()) e.specialization = 'Specialization is required'
    if (!form.location.trim())       e.location = 'Location is required'
    if (!/^[1-9][0-9]{5}$/.test(form.pincode)) e.pincode = 'Valid 6-digit pincode required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const { data } = await doctorService.create(form)
      toast.success(`Dr. ${data.name} added successfully!`)
      onSuccess(data)
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add doctor'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-forest-100 rounded-lg flex items-center justify-center">
              <Stethoscope size={16} className="text-forest-700" />
            </div>
            <h2 className="font-display text-lg text-gray-900">Add Doctor</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-stone-100 flex items-center justify-center transition-colors text-stone-400 hover:text-stone-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Name */}
          <div>
            <label className="input-label">Full Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Dr. Full Name"
              className={`input-field ${errors.name ? 'border-red-300 ring-1 ring-red-200' : ''}`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={11} />{errors.name}
              </p>
            )}
          </div>

          {/* Specialization */}
          <div>
            <label className="input-label">Specialization *</label>
            <select
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              className={`input-field ${errors.specialization ? 'border-red-300 ring-1 ring-red-200' : ''}`}
            >
              <option value="">Select specialization</option>
              {SPECIALIZATIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {errors.specialization && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={11} />{errors.specialization}
              </p>
            )}
          </div>

          {/* Location + Pincode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Location *</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Village, District, State"
                className={`input-field ${errors.location ? 'border-red-300 ring-1 ring-red-200' : ''}`}
              />
              {errors.location && (
                <p className="text-red-500 text-xs mt-1">{errors.location}</p>
              )}
            </div>
            <div>
              <label className="input-label">Pincode *</label>
              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                placeholder="6-digit code"
                maxLength={6}
                className={`input-field ${errors.pincode ? 'border-red-300 ring-1 ring-red-200' : ''}`}
              />
              {errors.pincode && (
                <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>
              )}
            </div>
          </div>

          {/* Phone + Email */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Phone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91-XXXXXXXXXX"
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="doctor@email.com"
                className="input-field"
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="input-label">Bio</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              placeholder="Brief description of experience and services…"
              className="input-field resize-none"
            />
          </div>

          {/* Available toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-stone-200 peer-checked:bg-forest-600 rounded-full transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-sm text-stone-600">Currently available for appointments</span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 justify-center"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 justify-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</>
              ) : 'Add Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
  }
