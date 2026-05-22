import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageSwitcher from './LanguageSwitcher'
import {
  LayoutDashboard, Stethoscope, Users, FileText,
  Brain, LogOut, Shield, Leaf
} from 'lucide-react'

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()

  const navItems = [
    { to: '/dashboard',  icon: LayoutDashboard, label: t('nav.dashboard') },
    { to: '/doctors',    icon: Stethoscope,     label: t('nav.doctors')   },
    { to: '/patients',   icon: Users,           label: t('nav.patients')  },
    { to: '/records',    icon: FileText,        label: t('nav.records')   },
    { to: '/ai-consult', icon: Brain,           label: t('nav.aiConsult') },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="fixed inset-y-0 left-0 w-60 bg-forest-950 flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-forest-800">
        <div className="w-8 h-8 bg-forest-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <Leaf size={16} className="text-white" />
        </div>
        <div>
          <p className="font-display text-white text-sm font-semibold leading-tight">
            {t('app.name')}
          </p>
          <p className="text-forest-400 text-xs">{t('app.tagline')}</p>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-forest-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-forest-700 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
            {user?.fullName?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.fullName}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isAdmin && <Shield size={10} className="text-clay-400" />}
              <span className="text-forest-400 text-xs">
                {isAdmin ? t('common.admin') : t('common.patient')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body
               transition-all duration-150 group
               ${isActive
                 ? 'bg-forest-700 text-white'
                 : 'text-forest-300 hover:bg-forest-800 hover:text-white'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={16}
                  className={isActive ? 'text-forest-200' : 'text-forest-500 group-hover:text-forest-300'}
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Language switcher */}
      <div className="border-t border-forest-800 pt-2">
        <LanguageSwitcher variant="sidebar" />
      </div>

      {/* Logout */}
      <div className="px-3 pb-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm
                     text-forest-400 hover:bg-forest-800 hover:text-white
                     transition-all duration-150 group"
        >
          <LogOut size={16} className="group-hover:text-forest-300" />
          {t('nav.signOut')}
        </button>
      </div>
    </aside>
  )
}
