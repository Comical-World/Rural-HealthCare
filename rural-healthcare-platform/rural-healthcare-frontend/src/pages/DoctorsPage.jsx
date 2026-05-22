import { useState, useEffect, useCallback } from 'react'
import { doctorService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import AddDoctorModal from '../components/AddDoctorModal'
import toast from 'react-hot-toast'
import {
  Stethoscope, Plus, Search, MapPin, Phone,
  CheckCircle2, XCircle, Trash2, SlidersHorizontal,
  RefreshCw
} from 'lucide-react'

function DoctorCard({ doctor, isAdmin, onDelete }) {
  const { t } = useLang()
  return (
    <div className="card card-hover p-5 flex flex-col gap-3 animate-fade-in">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-forest-100 rounded-full flex items-center justify-center text-forest-700 font-display font-semibold text-sm flex-shrink-0">
            {doctor.name.replace('Dr. ', '')[0]}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{doctor.name}</h3>
            <p className="text-forest-700 text-xs mt-0.5">{doctor.specialization}</p>
          </div>
        </div>
        <span className={doctor.available ? 'badge-green' : 'badge-gray'}>
          {doctor.available
            ? <><CheckCircle2 size={10} className="mr-1" />{t('doctors.available')}</>
            : <><XCircle size={10} className="mr-1" />{t('doctors.unavailable')}</>
          }
        </span>
      </div>

      {/* Details */}
      <div className="space-y-1.5">
        <div className="flex items-start gap-2 text-xs text-stone-500">
          <MapPin size={12} className="mt-0.5 flex-shrink-0 text-stone-400" />
          <span>{doctor.location}</span>
        </div>
        {doctor.phone && (
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Phone size={12} className="flex-shrink-0 text-stone-400" />
            <span>{doctor.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-stone-400">
          <span className="font-mono bg-stone-50 px-1.5 py-0.5 rounded text-stone-500">
            {t('doctors.pinLabel')} {doctor.pincode}
          </span>
        </div>
      </div>

      {/* Bio */}
      {doctor.bio && (
        <p className="text-xs text-stone-500 leading-relaxed border-t border-stone-50 pt-2.5 line-clamp-2">
          {doctor.bio}
        </p>
      )}

      {isAdmin && (
        <div className="pt-1 border-t border-stone-50">
          <button
            onClick={() => onDelete(doctor)}
            className="btn-danger text-xs py-1.5 px-3"
          >
            <Trash2 size={12} /> {t('doctors.remove')}
          </button>
        </div>
      )}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-full" />
        <div className="space-y-1.5 flex-1">
          <div className="skeleton h-3.5 w-32 rounded" />
          <div className="skeleton h-2.5 w-20 rounded" />
        </div>
      </div>
      <div className="skeleton h-2.5 w-full rounded" />
      <div className="skeleton h-2.5 w-24 rounded" />
    </div>
  )
}

export default function DoctorsPage() {
  const { isAdmin } = useAuth()
  const { t } = useLang()
  const [doctors, setDoctors]         = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [filterSpec, setFilterSpec]   = useState('')
  const [filterAvail, setFilterAvail] = useState('')
  const [specializations, setSpecializations] = useState([])
  const [showModal, setShowModal]     = useState(false)

  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterSpec)  params.specialization = filterSpec
      if (filterAvail) params.available = filterAvail === 'true'
      const { data } = await doctorService.getAll(params)
      setDoctors(data.doctors || [])
    } catch {
      toast.error(t('doctors.loadFailed'))
    } finally {
      setLoading(false)
    }
  }, [filterSpec, filterAvail, t])

  useEffect(() => { fetchDoctors() }, [fetchDoctors])

  useEffect(() => {
    doctorService.getSpecializations().then(({ data }) => setSpecializations(data)).catch(() => {})
  }, [])

  const handleDelete = async (doctor) => {
    if (!window.confirm(t('doctors.removeConfirm', { name: doctor.name }))) return
    try {
      await doctorService.delete(doctor.id)
      toast.success(`${doctor.name} ${t('doctors.removeSuccess')}`)
      setDoctors(d => d.filter(x => x.id !== doctor.id))
    } catch {
      toast.error(t('doctors.removeFailed'))
    }
  }

  const handleDoctorAdded = (newDoctor) => setDoctors(d => [newDoctor, ...d])

  const filtered = doctors.filter(d =>
    !search ||
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.location.toLowerCase().includes(search.toLowerCase()) ||
    d.pincode.includes(search)
  )

  const countLabel = loading
    ? t('doctors.loading')
    : `${filtered.length} ${filtered.length === 1 ? t('doctors.found') : t('doctors.foundPlural')}`

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl text-gray-900">{t('doctors.title')}</h1>
          <p className="text-stone-500 mt-1 text-sm">{countLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchDoctors} className="btn-secondary py-2 px-3" title={t('doctors.refresh')}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          {isAdmin && (
            <button onClick={() => setShowModal(true)} className="btn-primary">
              <Plus size={16} /> {t('doctors.addDoctor')}
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('doctors.searchPlaceholder')}
            className="input-field pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-stone-400" />
          <select
            value={filterSpec}
            onChange={e => setFilterSpec(e.target.value)}
            className="input-field py-2 text-xs w-44"
          >
            <option value="">{t('doctors.allSpecializations')}</option>
            {specializations.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={filterAvail}
            onChange={e => setFilterAvail(e.target.value)}
            className="input-field py-2 text-xs w-36"
          >
            <option value="">{t('doctors.allStatus')}</option>
            <option value="true">{t('doctors.available')}</option>
            <option value="false">{t('doctors.unavailable')}</option>
          </select>
          {(filterSpec || filterAvail || search) && (
            <button
              onClick={() => { setFilterSpec(''); setFilterAvail(''); setSearch('') }}
              className="text-xs text-stone-500 hover:text-stone-700 underline"
            >
              {t('doctors.clearFilters')}
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <Stethoscope size={28} className="text-stone-300" />
          </div>
          <h3 className="font-display text-lg text-stone-700 mb-1">{t('doctors.noResults')}</h3>
          <p className="text-stone-400 text-sm mb-4">
            {search ? t('doctors.noResultsSearch') : t('doctors.noResultsFilter')}
          </p>
          {isAdmin && !search && (
            <button onClick={() => setShowModal(true)} className="btn-primary">
              <Plus size={16} /> {t('doctors.addFirst')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(doctor => (
            <DoctorCard key={doctor.id} doctor={doctor} isAdmin={isAdmin} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {showModal && (
        <AddDoctorModal onClose={() => setShowModal(false)} onSuccess={handleDoctorAdded} />
      )}
    </div>
  )
}
