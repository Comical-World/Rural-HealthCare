import { useState, useEffect, useCallback } from 'react'
import { patientService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import PatientModal from '../components/PatientModal'
import RecordModal  from '../components/RecordModal'
import toast from 'react-hot-toast'
import {
  Users, Plus, Search, MapPin, Phone, RefreshCw,
  Pencil, Trash2, FileText, Calendar, Droplets,
  AlertTriangle, CheckCircle2, XCircle
} from 'lucide-react'

// ── Skeleton ──────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-full" />
        <div className="space-y-1.5 flex-1">
          <div className="skeleton h-3.5 w-36 rounded" />
          <div className="skeleton h-2.5 w-20 rounded" />
        </div>
      </div>
      <div className="skeleton h-2.5 w-full rounded" />
      <div className="skeleton h-2.5 w-28 rounded" />
    </div>
  )
}

// ── Patient Card ──────────────────────────────────────────────────────────────
function PatientCard({ patient, isAdmin, onEdit, onDelete, onAddRecord }) {
  const { t } = useLang()
  const initials = patient.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  const genderColor = {
    MALE: 'bg-blue-50 text-blue-700',
    FEMALE: 'bg-pink-50 text-pink-700',
    OTHER: 'bg-stone-50 text-stone-600',
  }[patient.gender] || 'bg-stone-50 text-stone-600'

  return (
    <div className="card card-hover p-5 flex flex-col gap-3 animate-fade-in">
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-clay-100 flex items-center justify-center text-clay-700 font-display font-semibold text-sm flex-shrink-0">
            {initials}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{patient.fullName}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              {patient.gender && (
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${genderColor}`}>
                  {t(`patients.modal.gender${patient.gender.charAt(0) + patient.gender.slice(1).toLowerCase()}`)}
                </span>
              )}
              {patient.bloodGroup && (
                <span className="flex items-center gap-1 text-xs text-red-600">
                  <Droplets size={10} />{patient.bloodGroup}
                </span>
              )}
            </div>
          </div>
        </div>
        <span className={patient.active ? 'badge-green' : 'badge-gray'}>
          {patient.active
            ? <><CheckCircle2 size={10} className="mr-1" />{t('patients.active')}</>
            : <><XCircle size={10} className="mr-1" />{t('patients.inactive')}</>
          }
        </span>
      </div>

      {/* Details */}
      <div className="space-y-1.5 text-xs text-stone-500">
        <div className="flex items-start gap-2">
          <MapPin size={11} className="mt-0.5 flex-shrink-0 text-stone-400" />
          <span>{patient.village}, {patient.district}, {patient.state}</span>
        </div>
        {patient.phone && (
          <div className="flex items-center gap-2">
            <Phone size={11} className="flex-shrink-0 text-stone-400" />
            <span>{patient.phone}</span>
          </div>
        )}
        {patient.dateOfBirth && (
          <div className="flex items-center gap-2">
            <Calendar size={11} className="flex-shrink-0 text-stone-400" />
            <span>{t('patients.dob')}: {patient.dateOfBirth}</span>
          </div>
        )}
        {patient.chronicConditions && (
          <div className="flex items-start gap-2">
            <AlertTriangle size={11} className="mt-0.5 flex-shrink-0 text-amber-400" />
            <span className="text-amber-700 line-clamp-1">{patient.chronicConditions}</span>
          </div>
        )}
      </div>

      {/* Record count badge */}
      <div className="flex items-center gap-1.5 text-xs text-stone-400 border-t border-stone-50 pt-2.5">
        <FileText size={11} />
        <span>{patient.recordCount} {t('patients.records')}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => onAddRecord(patient)}
          className="btn-secondary text-xs py-1.5 px-3 flex-1">
          <FileText size={12} /> {t('patients.viewRecords')}
        </button>
        <button onClick={() => onEdit(patient)}
          className="btn-secondary text-xs py-1.5 px-3">
          <Pencil size={12} />
        </button>
        {isAdmin && (
          <button onClick={() => onDelete(patient)}
            className="btn-danger text-xs py-1.5 px-3">
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  )
}

// ── Patient Records Drawer ────────────────────────────────────────────────────
function PatientRecordsDrawer({ patient, onClose, onRecordAdded }) {
  const { t } = useLang()
  const [records, setRecords]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)

  const loadRecords = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await patientService.getRecords(patient.id)
      setRecords(data.records || [])
    } catch {
      toast.error(t('records.loadFailed'))
    } finally {
      setLoading(false)
    }
  }, [patient.id, t])

  useEffect(() => { loadRecords() }, [loadRecords])

  const handleDelete = async (recordId) => {
    if (!window.confirm(t('records.deleteConfirm'))) return
    try {
      await patientService.deleteRecord(patient.id, recordId)
      toast.success(t('records.deleteSuccess'))
      setRecords(r => r.filter(x => x.id !== recordId))
    } catch { toast.error(t('records.deleteFailed')) }
  }

  const recordTypeColors = {
    CONSULTATION: 'bg-blue-50 text-blue-700',
    LAB_RESULT: 'bg-purple-50 text-purple-700',
    PRESCRIPTION: 'bg-green-50 text-green-700',
    VACCINATION: 'bg-teal-50 text-teal-700',
    SURGERY: 'bg-red-50 text-red-700',
    FOLLOW_UP: 'bg-orange-50 text-orange-700',
    OTHER: 'bg-stone-50 text-stone-600',
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 px-0 sm:px-4 animate-fade-in">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-modal w-full sm:max-w-2xl max-h-[85vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div>
            <h2 className="font-display text-lg text-gray-900">{patient.fullName}</h2>
            <p className="text-xs text-stone-400">{records.length} {t('patients.records')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowModal(true)} className="btn-primary text-xs py-1.5 px-3">
              <Plus size={13} /> {t('records.addRecord')}
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-stone-100 flex items-center justify-center text-stone-400 hover:text-stone-600">
              <span className="text-lg leading-none">×</span>
            </button>
          </div>
        </div>

        {/* Records list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-forest-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : records.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <FileText size={32} className="text-stone-200 mb-3" />
              <p className="text-stone-400 text-sm">{t('records.noResultsDesc')}</p>
            </div>
          ) : (
            records.map(record => (
              <div key={record.id} className="card p-4 space-y-2 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`badge text-xs ${recordTypeColors[record.recordType] || 'bg-stone-50 text-stone-600'}`}>
                      {t(`records.types.${record.recordType}`)}
                    </span>
                    <h4 className="font-semibold text-gray-900">{record.title}</h4>
                  </div>
                  <button onClick={() => handleDelete(record.id)} className="btn-danger text-xs py-1 px-2 flex-shrink-0">
                    <Trash2 size={11} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-stone-500">
                  <span>{t('records.visitDate')}: <strong className="text-stone-700">{record.visitDate}</strong></span>
                  {record.doctorName && <span>{t('records.doctor')}: <strong className="text-stone-700">{record.doctorName}</strong></span>}
                  {record.followUpDate && <span>{t('records.followUp')}: <strong className="text-stone-700">{record.followUpDate}</strong></span>}
                </div>
                {record.symptoms && (
                  <p className="text-xs text-stone-500"><span className="font-medium text-stone-700">{t('records.symptoms')}:</span> {record.symptoms}</p>
                )}
                {record.diagnosis && (
                  <p className="text-xs text-stone-500"><span className="font-medium text-stone-700">{t('records.diagnosis')}:</span> {record.diagnosis}</p>
                )}
                {record.prescription && (
                  <p className="text-xs text-stone-500"><span className="font-medium text-stone-700">{t('records.prescription')}:</span> {record.prescription}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <RecordModal
          patientId={patient.id}
          patientName={patient.fullName}
          onClose={() => setShowModal(false)}
          onSuccess={(rec) => { setRecords(r => [rec, ...r]); onRecordAdded?.() }}
        />
      )}
    </div>
  )
}

// ── Main PatientsPage ─────────────────────────────────────────────────────────
export default function PatientsPage() {
  const { isAdmin } = useAuth()
  const { t } = useLang()
  const [patients, setPatients]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [search, setSearch]             = useState('')
  const [filterActive, setFilterActive] = useState('')
  const [modalPatient, setModalPatient] = useState(null)   // null=closed, false=add, obj=edit
  const [drawerPatient, setDrawerPatient] = useState(null)

  const fetchPatients = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search)       params.search = search
      if (filterActive) params.active = filterActive === 'true'
      const { data } = await patientService.getAll(params)
      setPatients(data.patients || [])
    } catch {
      toast.error(t('patients.loadFailed'))
    } finally {
      setLoading(false)
    }
  }, [search, filterActive, t])

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 300)
    return () => clearTimeout(timer)
  }, [fetchPatients])

  const handleDelete = async (patient) => {
    if (!window.confirm(t('patients.deleteConfirm', { name: patient.fullName }))) return
    try {
      await patientService.delete(patient.id)
      toast.success(t('patients.deleteSuccess'))
      setPatients(p => p.filter(x => x.id !== patient.id))
    } catch {
      toast.error(t('patients.deleteFailed'))
    }
  }

  const handleSaved = (data, isEdit) => {
    if (isEdit) {
      setPatients(p => p.map(x => x.id === data.id ? data : x))
    } else {
      setPatients(p => [data, ...p])
    }
  }

  const countLabel = loading
    ? t('patients.loading')
    : `${patients.length} ${patients.length === 1 ? t('patients.found') : t('patients.foundPlural')}`

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl text-gray-900">{t('patients.title')}</h1>
          <p className="text-stone-500 mt-1 text-sm">{countLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchPatients} className="btn-secondary py-2 px-3">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setModalPatient(false)} className="btn-primary">
            <Plus size={16} /> {t('patients.addPatient')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder={t('patients.searchPlaceholder')} className="input-field pl-9" />
        </div>
        <select value={filterActive} onChange={e => setFilterActive(e.target.value)}
          className="input-field py-2 text-xs w-36">
          <option value="">{t('patients.allStatus')}</option>
          <option value="true">{t('patients.activeOnly')}</option>
          <option value="false">{t('patients.inactiveOnly')}</option>
        </select>
        {(search || filterActive) && (
          <button onClick={() => { setSearch(''); setFilterActive('') }}
            className="text-xs text-stone-500 hover:text-stone-700 underline">
            {t('patients.clearFilters')}
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : patients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <Users size={28} className="text-stone-300" />
          </div>
          <h3 className="font-display text-lg text-stone-700 mb-1">{t('patients.noResults')}</h3>
          <p className="text-stone-400 text-sm mb-4">
            {search ? t('patients.noResultsSearch') : t('patients.noResultsFilter')}
          </p>
          <button onClick={() => setModalPatient(false)} className="btn-primary">
            <Plus size={16} /> {t('patients.addFirst')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map(p => (
            <PatientCard
              key={p.id}
              patient={p}
              isAdmin={isAdmin}
              onEdit={setModalPatient}
              onDelete={handleDelete}
              onAddRecord={setDrawerPatient}
            />
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      {modalPatient !== null && (
        <PatientModal
          patient={modalPatient || null}
          onClose={() => setModalPatient(null)}
          onSuccess={handleSaved}
        />
      )}

      {/* Records drawer */}
      {drawerPatient && (
        <PatientRecordsDrawer
          patient={drawerPatient}
          onClose={() => setDrawerPatient(null)}
          onRecordAdded={fetchPatients}
        />
      )}
    </div>
  )
}
