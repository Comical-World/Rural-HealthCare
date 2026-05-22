import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import { statsService } from '../services/api'
import {
  Stethoscope, Users, Brain, ArrowRight, Shield,
  FileText, CheckCircle2, Activity, RefreshCw
} from 'lucide-react'

// ── Live stat card ────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, value, label, sub, color }) {
  return (
    <div className={`card p-5 border ${color.border} ${color.bg}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xl font-display font-bold text-gray-900 leading-none">
            {value ?? <span className="skeleton inline-block w-8 h-6 rounded" />}
          </p>
          <p className={`text-sm font-medium mt-1 ${color.text}`}>{label}</p>
          {sub && <p className="text-xs text-stone-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color.iconBg}`}>
          <Icon size={17} className={color.iconColor} />
        </div>
      </div>
    </div>
  )
}

// ── Nav shortcut card ─────────────────────────────────────────────────────────
function QuickCard({ to, icon: Icon, title, desc, color }) {
  return (
    <Link to={to}
      className={`card card-hover p-5 border ${color} flex items-start gap-4 group`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-white shadow-sm`}>
        <Icon size={18} className="text-stone-600" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
        <p className="text-stone-500 text-xs mt-0.5 leading-relaxed">{desc}</p>
      </div>
      <ArrowRight size={15} className="text-stone-300 group-hover:text-stone-500 mt-0.5 transition-colors flex-shrink-0" />
    </Link>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const { t } = useLang()
  const [stats, setStats]       = useState(null)
  const [loading, setLoading]   = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadStats = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    try {
      const { data } = await statsService.get()
      setStats(data)
    } catch {
      // Stats are non-critical; fail silently
      setStats(null)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { loadStats() }, [])

  const statCards = [
    {
      icon: Stethoscope,
      value: loading ? null : stats?.totalDoctors ?? '—',
      label: t('nav.doctors'),
      sub: stats ? `${stats.availableDoctors} ${t('doctors.available').toLowerCase()}` : null,
      color: {
        bg: 'bg-forest-50', border: 'border-forest-100',
        text: 'text-forest-700', iconBg: 'bg-forest-100', iconColor: 'text-forest-700'
      }
    },
    {
      icon: Users,
      value: loading ? null : stats?.totalPatients ?? '—',
      label: t('nav.patients'),
      sub: stats ? `${stats.activePatients} ${t('patients.active').toLowerCase()}` : null,
      color: {
        bg: 'bg-clay-50', border: 'border-clay-100',
        text: 'text-clay-700', iconBg: 'bg-clay-100', iconColor: 'text-clay-700'
      }
    },
    {
      icon: FileText,
      value: loading ? null : stats?.totalRecords ?? '—',
      label: t('nav.records'),
      sub: t('dashboard.overviewTitle'),
      color: {
        bg: 'bg-violet-50', border: 'border-violet-100',
        text: 'text-violet-700', iconBg: 'bg-violet-100', iconColor: 'text-violet-700'
      }
    },
    {
      icon: Activity,
      value: loading ? null : stats?.totalUsers ?? '—',
      label: 'Platform Users',
      sub: isAdmin ? 'Full access' : 'Standard access',
      color: {
        bg: 'bg-blue-50', border: 'border-blue-100',
        text: 'text-blue-700', iconBg: 'bg-blue-100', iconColor: 'text-blue-700'
      }
    },
  ]

  const quickCards = [
    {
      to: '/doctors', icon: Stethoscope,
      title: t('nav.doctors'), desc: t('dashboard.doctorsDesc'),
      color: 'border-forest-100 bg-forest-50/50'
    },
    {
      to: '/patients', icon: Users,
      title: t('nav.patients'), desc: t('dashboard.patientsDesc'),
      color: 'border-clay-100 bg-clay-50/50'
    },
    {
      to: '/records', icon: FileText,
      title: t('nav.records'), desc: 'View all health records across patients',
      color: 'border-violet-100 bg-violet-50/50'
    },
    {
      to: '/ai-consult', icon: Brain,
      title: t('nav.aiConsult'), desc: t('dashboard.aiConsultDesc'),
      color: 'border-stone-200 bg-stone-50/50'
    },
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {isAdmin && (
              <span className="badge-orange flex items-center gap-1 text-xs">
                <Shield size={10} /> {t('common.admin')}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl text-gray-900">
            {t('dashboard.greeting')}, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-stone-500 mt-1 text-sm">{t('dashboard.subtitle')}</p>
        </div>
        <button
          onClick={() => loadStats(true)}
          className="btn-secondary py-2 px-3"
          title="Refresh stats"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Live stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <StatCard key={i} {...card} />
        ))}
      </div>

      {/* Quick access */}
      <h2 className="font-display text-xl text-gray-800 mb-4">{t('dashboard.quickAccess')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {quickCards.map(card => (
          <QuickCard key={card.to} {...card} />
        ))}
      </div>

      {/* Platform overview */}
      <div className="card p-6 border border-forest-100 bg-forest-50">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 size={16} className="text-forest-600" />
          <h3 className="font-display text-lg text-forest-900">{t('dashboard.overviewTitle')}</h3>
        </div>
        <p className="text-forest-700 text-sm leading-relaxed">
          {t('dashboard.overviewText')}
        </p>
        {isAdmin && (
          <p className="mt-3 text-forest-600 text-xs font-medium border-t border-forest-200 pt-3">
            {t('dashboard.adminNote')}
          </p>
        )}
      </div>
    </div>
  )
}
