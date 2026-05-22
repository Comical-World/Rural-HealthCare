import { useState, useEffect } from 'react'
import { patientService } from '../services/api'
import { useLang } from '../context/LanguageContext'
import toast from 'react-hot-toast'
import { X, Users, AlertCircle } from 'lucide-react'

const INITIAL = {
  fullName: '', dateOfBirth: '', gender: 'OTHER',
  phone: '', email: '', village: '', district: '',
  state: '', pincode: '', bloodGroup: '',
  knownAllergies: '', chronicConditions: '',
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function PatientModal({ patient, onClose, onSuccess }) {
  const { t } = useLang()
  const isEdit = !!patient
  const [form, setForm]     = useState(INITIAL)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  useEffect(() => {
    if (patient) {
      setForm({
        fullName:          patient.fullName || '',
        dateOfBirth:       patient.dateOfBirth || '',
        gender:            patient.gender || 'OTHER',
        phone:             patient.phone || '',
        email:             patient.email || '',
        village:           patient.village || '',
        district:          patient.district || '',
        state:             patient.state || '',
        pincode:           patient.pincode || '',
        bloodGroup:        patient.bloodGroup || '',
        knownAllergies:    patient.knownAllergies || '',
        chronicConditions: patient.chronicConditions || '',
      })
    }
  }, [patient])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.fullName.trim())  e.fullName = t('patients.modal.nameRequired')
    if (!form.village.trim())   e.village  = t('patients.modal.villageRequired')
    if (!form.district.trim())  e.district = t('patients.modal.districtRequired')
    if (!form.state.trim())     e.state    = t('patients.modal.stateRequired')
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const payload = { ...form, gender: form.gender || 'OTHER' }
      const { data } = isEdit
        ? await patientService.update(patient.id, payload)
        : await patientService.create(payload)
      toast.success(isEdit ? t('patients.modal.updateSuccess') : t('patients.modal.addSuccess'))
      onSuccess(data, isEdit)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || t('patients.modal.failed'))
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ name, label, children, required }) => (
    <div>
      <label className="input-label">{label}{required && ' *'}</label>
      {children}
      {errors[name] && (
        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
          <AlertCircle size={11} />{errors[name]}
        </p>
      )}
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-clay-100 rounded-lg flex items-center justify-center">
              <Users size={16} className="text-clay-700" />
            </div>
            <h2 className="font-display text-lg text-gray-900">
              {isEdit ? t('patients.modal.editTitle') : t('patients.modal.addTitle')}
            </h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-stone-100 flex items-center justify-center transition-colors text-stone-400 hover:text-stone-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Name + DOB */}
          <div className="grid grid-cols-2 gap-3">
            <Field name="fullName" label={t('patients.modal.fullName')} required>
              <input name="fullName" value={form.fullName} onChange={handleChange}
                placeholder={t('patients.modal.fullNamePlaceholder')}
                className={`input-field ${errors.fullName ? 'border-red-300' : ''}`} />
            </Field>
            <Field name="dateOfBirth" label={t('patients.modal.dob')}>
              <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange}
                className="input-field" />
            </Field>
          </div>

          {/* Gender + Blood Group */}
          <div className="grid grid-cols-2 gap-3">
            <Field name="gender" label={t('patients.modal.gender')}>
              <select name="gender" value={form.gender} onChange={handleChange} className="input-field">
                <option value="MALE">{t('patients.modal.genderMale')}</option>
                <option value="FEMALE">{t('patients.modal.genderFemale')}</option>
                <option value="OTHER">{t('patients.modal.genderOther')}</option>
              </select>
            </Field>
            <Field name="bloodGroup" label={t('patients.modal.bloodGroup')}>
              <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field">
                <option value="">—</option>
                {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </Field>
          </div>

          {/* Phone + Email */}
          <div className="grid grid-cols-2 gap-3">
            <Field name="phone" label={t('patients.modal.phone')}>
              <input name="phone" value={form.phone} onChange={handleChange}
                placeholder={t('patients.modal.phonePlaceholder')} className="input-field" />
            </Field>
            <Field name="email" label={t('patients.modal.email')}>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                placeholder={t('patients.modal.emailPlaceholder')} className="input-field" />
            </Field>
          </div>

          {/* Village + District */}
          <div className="grid grid-cols-2 gap-3">
            <Field name="village" label={t('patients.modal.village')} required>
              <input name="village" value={form.village} onChange={handleChange}
                placeholder={t('patients.modal.villagePlaceholder')}
                className={`input-field ${errors.village ? 'border-red-300' : ''}`} />
            </Field>
            <Field name="district" label={t('patients.modal.district')} required>
              <input name="district" value={form.district} onChange={handleChange}
                placeholder={t('patients.modal.districtPlaceholder')}
                className={`input-field ${errors.district ? 'border-red-300' : ''}`} />
            </Field>
          </div>

          {/* State + Pincode */}
          <div className="grid grid-cols-2 gap-3">
            <Field name="state" label={t('patients.modal.state')} required>
              <input name="state" value={form.state} onChange={handleChange}
                placeholder={t('patients.modal.statePlaceholder')}
                className={`input-field ${errors.state ? 'border-red-300' : ''}`} />
            </Field>
            <Field name="pincode" label={t('patients.modal.pincode')}>
              <input name="pincode" value={form.pincode} onChange={handleChange}
                placeholder={t('patients.modal.pincodePlaceholder')} maxLength={6} className="input-field" />
            </Field>
          </div>

          {/* Allergies */}
          <Field name="knownAllergies" label={t('patients.modal.allergies')}>
            <input name="knownAllergies" value={form.knownAllergies} onChange={handleChange}
              placeholder={t('patients.modal.allergiesPlaceholder')} className="input-field" />
          </Field>

          {/* Chronic Conditions */}
          <Field name="chronicConditions" label={t('patients.modal.conditions')}>
            <textarea name="chronicConditions" value={form.chronicConditions} onChange={handleChange}
              rows={2} placeholder={t('patients.modal.conditionsPlaceholder')}
              className="input-field resize-none" />
          </Field>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center" disabled={loading}>
              {t('patients.modal.cancel')}
            </button>
            <button type="submit" disabled={loading}
              className="btn-primary flex-1 justify-center disabled:opacity-60 disabled:cursor-not-allowed">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('patients.modal.saving')}</>
                : t('patients.modal.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
