import { useState, useEffect, useCallback } from 'react'
import { recordsService } from '../services/api'
import { useLang } from '../context/LanguageContext'
import toast from 'react-hot-toast'
import { FileText, Search, RefreshCw, User, Stethoscope, Calendar } from 'lucide-react'

const TYPE_COLORS = {
  CONSULTATION: 'bg-blue-50 text-blue-700 border-blue-100',
  LAB_RESULT:   'bg-purple-50 text-purple-700 border-purple-100',
  PRESCRIPTION: 'bg-green-50 text-green-700 border-green-100',
  VACCINATION:  'bg-teal-50 text-teal-700 border-teal-100',
  SURGERY:      'bg-red-50 text-red-700 border-red-100',
  FOLLOW_UP:    'bg-orange-50 text-orange-700 border-orange-100',
  OTHER:        'bg-stone-50 text-stone-600 border-stone-100',
}

function RecordRow({ record, t }) {
  const [expanded, setExpanded] = useState(false)
  const colorClass = TYPE_COLORS[record.recordType] || TYPE_COLORS.OTHER

  return (
    <div className="card border border-stone-100 overflow-hidden animate-fade-in">
      {/* Summary row */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-stone-50 transition-colors"
      >
        <div className={`badge border ${colorClass} flex-shrink-0`}>
          {t(`records.types.${record.recordType}`)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{record.title}</p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-stone-400">
            <span className="flex items-center gap-1"><User size={10} />{record.patientName}</span>
            {record.doctorName && (
              <span className="flex items-center gap-1"><Stethoscope size={10} />{record.doctorName}</span>
            )}
            <span className="flex items-center gap-1"><Calendar size={10} />{record.visitDate}</span>
          </div>
        </div>
        <span className="text-stone-300 text-lg leading-none flex-shrink-0">
          {expanded ? '−' : '+'}
        </span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-5 pb-4 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-stone-50 text-sm">
          {record.symptoms && (
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">{t('records.symptoms')}</p>
              <p className="text-stone-700 text-xs leading-relaxed">{record.symptoms}</p>
            </div>
          )}
          {record.diagnosis && (
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">{t('records.diagnosis')}</p>
              <p className="text-stone-700 text-xs leading-relaxed">{record.diagnosis}</p>
            </div>
          )}
          {record.prescription && (
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">{t('records.prescription')}</p>
              <p className="text-stone-700 text-xs leading-relaxed">{record.prescription}</p>
            </div>
          )}
          {record.notes && (
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">{t('records.notes')}</p>
              <p className="text-stone-700 text-xs leading-relaxed">{record.notes}</p>
            </div>
          )}
          {record.followUpDate && (
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">{t('records.followUp')}</p>
              <p className="text-stone-700 text-xs">{record.followUpDate}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SkeletonRow() {
  return (
    <div className="card p-4 flex items-center gap-4">
      <div className="skeleton h-5 w-24 rounded-full" />
      <div className="flex-1 space-y-1.5">
        <div className="skeleton h-3.5 w-48 rounded" />
        <div className="skeleton h-2.5 w-32 rounded" />
      </div>
    </div>
  )
}

export default function RecordsPage() {
  const { t } = useLang()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await recordsService.getAll()
      setRecords(data.records || [])
    } catch {
      toast.error(t('records.loadFailed'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => { fetchRecords() }, [fetchRecords])

  const filtered = records.filter(r => {
    const matchSearch = !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.patientName.toLowerCase().includes(search.toLowerCase()) ||
      (r.doctorName || '').toLowerCase().includes(search.toLowerCase())
    const matchType = !typeFilter || r.recordType === typeFilter
    return matchSearch && matchType
  })

  const countLabel = loading
    ? t('records.loading')
    : `${filtered.length} ${filtered.length === 1 ? t('records.found') : t('records.foundPlural')}`

  const RECORD_TYPES = ['CONSULTATION','LAB_RESULT','PRESCRIPTION','VACCINATION','SURGERY','FOLLOW_UP','OTHER']

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl text-gray-900">{t('records.title')}</h1>
          <p className="text-stone-500 mt-1 text-sm">{countLabel}</p>
        </div>
        <button onClick={fetchRecords} className="btn-secondary py-2 px-3">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder={`${t('common.search')} ${t('records.title').toLowerCase()}…`}
            className="input-field pl-9" />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="input-field py-2 text-xs w-40">
          <option value="">{t('records.type')}: All</option>
          {RECORD_TYPES.map(rt => (
            <option key={rt} value={rt}>{t(`records.types.${rt}`)}</option>
          ))}
        </select>
        {(search || typeFilter) && (
          <button onClick={() => { setSearch(''); setTypeFilter('') }}
            className="text-xs text-stone-500 hover:text-stone-700 underline">
            {t('patients.clearFilters')}
          </button>
        )}
      </div>

      {/* Records */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <FileText size={28} className="text-stone-300" />
          </div>
          <h3 className="font-display text-lg text-stone-700 mb-1">{t('records.noResults')}</h3>
          <p className="text-stone-400 text-sm">{t('records.noResultsDesc')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(record => (
            <RecordRow key={record.id} record={record} t={t} />
          ))}
        </div>
      )}
    </div>
  )
}
