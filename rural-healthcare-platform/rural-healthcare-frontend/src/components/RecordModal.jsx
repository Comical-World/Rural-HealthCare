import { useState, useEffect } from 'react'
import { patientService, doctorService } from '../services/api'
import { useLang } from '../context/LanguageContext'
import toast from 'react-hot-toast'
import { X, FileText, AlertCircle } from 'lucide-react'

const RECORD_TYPES = [
  'CONSULTATION','LAB_RESULT','PRESCRIPTION',
  'VACCINATION','SURGERY','FOLLOW_UP','OTHER'
]

const INITIAL = {
  title: '', recordType: 'CONSULTATION', doctorId: '',
  visitDate: new Date().toISOString().split('T')[0],
  followUpDate: '', symptoms: '', diagnosis: '', prescription: '', notes: '',
}

export default function RecordModal({ patientId, patientName, onClose, onSuccess }) {
  const { t } = useLang()
  const [form, setForm]       = useState(INITIAL)
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  useEffect(() => {
    doctorService.getAll().then(({ data }) => setDoctors(data.doctors || [])).catch(() => {})
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = t('records.modal.titleRequired')
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const payload = {
        ...form,
        doctorId: form.doctorId ? Number(form.doctorId) : null,
        followUpDate: form.followUpDate || null,
      }
      const { data } = await patientService.createRecord(patientId, payload)
      toast.success(t('records.modal.addSuccess'))
      onSuccess(data)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || t('records.modal.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
              <FileText size={16} className="text-violet-700" />
            </div>
            <div>
              <h2 className="font-display text-lg text-gray-900 leading-tight">{t('records.modal.addTitle')}</h2>
              <p className="text-xs text-stone-400">{patientName}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-stone-100 flex items-center justify-center transition-colors text-stone-400 hover:text-stone-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Title */}
          <div>
            <label className="input-label">{t('records.modal.title')} *</label>
            <input name="title" value={form.title} onChange={handleChange}
              placeholder={t('records.modal.titlePlaceholder')}
              className={`input-field ${errors.title ? 'border-red-300' : ''}`} />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={11} />{errors.title}
              </p>
            )}
          </div>

          {/* Type + Doctor */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">{t('records.modal.recordType')}</label>
              <select name="recordType" value={form.recordType} onChange={handleChange} className="input-field">
                {RECORD_TYPES.map(rt => (
                  <option key={rt} value={rt}>{t(`records.types.${rt}`)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">{t('records.modal.doctor')}</label>
              <select name="doctorId" value={form.doctorId} onChange={handleChange} className="input-field">
                <option value="">{t('records.modal.doctorPlaceholder')}</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>

          {/* Visit date + Follow-up date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">{t('records.modal.visitDate')}</label>
              <input type="date" name="visitDate" value={form.visitDate} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="input-label">{t('records.modal.followUpDate')}</label>
              <input type="date" name="followUpDate" value={form.followUpDate} onChange={handleChange} className="input-field" />
            </div>
          </div>

          {/* Symptoms */}
          <div>
            <label className="input-label">{t('records.modal.symptoms')}</label>
            <textarea name="symptoms" value={form.symptoms} onChange={handleChange}
              rows={2} placeholder={t('records.modal.symptomsPlaceholder')} className="input-field resize-none" />
          </div>

          {/* Diagnosis */}
          <div>
            <label className="input-label">{t('records.modal.diagnosis')}</label>
            <textarea name="diagnosis" value={form.diagnosis} onChange={handleChange}
              rows={2} placeholder={t('records.modal.diagnosisPlaceholder')} className="input-field resize-none" />
          </div>

          {/* Prescription */}
          <div>
            <label className="input-label">{t('records.modal.prescription')}</label>
            <textarea name="prescription" value={form.prescription} onChange={handleChange}
              rows={2} placeholder={t('records.modal.prescriptionPlaceholder')} className="input-field resize-none" />
          </div>

          {/* Notes */}
          <div>
            <label className="input-label">{t('records.modal.notes')}</label>
            <textarea name="notes" value={form.notes} onChange={handleChange}
              rows={2} placeholder={t('records.modal.notesPlaceholder')} className="input-field resize-none" />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center" disabled={loading}>
              {t('records.modal.cancel')}
            </button>
            <button type="submit" disabled={loading}
              className="btn-primary flex-1 justify-center disabled:opacity-60 disabled:cursor-not-allowed">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('records.modal.saving')}</>
                : t('records.modal.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
