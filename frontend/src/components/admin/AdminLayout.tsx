'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import Cookies from 'js-cookie'
import { getMe } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { useLang } from '@/lib/langContext'

interface AdminLayoutProps { children: React.ReactNode }

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, setAuth, logout } = useAuthStore()
  const [loading, setLoading] = useState(!user)
  const [collapsed, setCollapsed] = useState(false)
  const { lang, setLang, t, isRtl } = useLang()

  useEffect(() => {
    const token = Cookies.get('malahi_token')
    if (!token) { router.push('/admin/login'); return }
    if (!user) {
      getMe().then(r => { setAuth(token, r.data); setLoading(false) })
        .catch(() => { router.push('/admin/login') })
    } else setLoading(false)
  }, [])

  const handleLogout = () => { logout(); router.push('/admin/login') }

  const settingsNav = [
    { href: '/admin/settings/branches',        label: t.layout_settingsBranches },
    { href: '/admin/settings/specialities',    label: t.layout_settingsSpecialities },
    { href: '/admin/settings/professions',     label: t.layout_settingsProfessions },
    { href: '/admin/settings/nationalities',   label: t.layout_settingsNationalities },
    { href: '/admin/settings/statuses',        label: t.layout_settingsStatuses },
    { href: '/admin/settings/email-templates', label: t.layout_settingsEmailTemplates },
    { href: '/admin/settings/system',          label: t.layout_settingsSystem },
  ]

  const isSettingsActive = settingsNav.some(s => pathname === s.href)

  const navLink = (href: string, icon: string, label: string) => (
    <Link key={href} href={href} title={collapsed ? label : undefined}
      className={`flex items-center gap-2.5 rounded-lg text-sm transition-all
        ${collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'}
        ${pathname.startsWith(href)
          ? 'bg-white/15 text-white font-semibold'
          : 'text-white/60 hover:text-white hover:bg-white/10'
        }`}>
      <span className="flex-shrink-0 text-base leading-none">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )

  // Chevron: points away from sidebar edge to signal expand/collapse direction
  const chevron = isRtl
    ? (collapsed ? '‹' : '›')
    : (collapsed ? '›' : '‹')

  if (loading) return (
    <div className="min-h-screen bg-brand-blue-light flex items-center justify-center">
      <p className="text-brand-blue font-semibold">{t.loading}</p>
    </div>
  )

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-50 flex">

      {/* Sidebar */}
      <aside className={`
        ${collapsed ? 'w-14' : 'w-56'}
        transition-[width] duration-200 ease-in-out
        bg-brand-blue text-white flex flex-col min-h-screen flex-shrink-0 overflow-hidden
      `}>

        {/* Top: logo + user + lang + toggle */}
        <div className={`border-b border-white/10 ${collapsed ? 'p-2' : 'p-4'} transition-all duration-200`}>
          {collapsed ? (
            <div className="flex flex-col items-center gap-3">
              {/* Collapsed logo */}
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-black text-white text-sm select-none">
                M
              </div>
              {/* Toggle button */}
              <button
                onClick={() => setCollapsed(false)}
                title="Expand sidebar"
                className="flex items-center justify-center w-8 h-8 rounded-md text-white/50 hover:text-white hover:bg-white/10 transition-all text-lg font-bold"
              >
                {isRtl ? '‹' : '›'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <Image src="/malahi-logo.svg" alt="Malahi" width={80} height={28} className="h-7 w-auto brightness-0 invert" />
                  <p className="text-brand-yellow text-xs">{t.layout_careersAdmin}</p>
                </div>
                {/* Collapse toggle */}
                <button
                  onClick={() => setCollapsed(true)}
                  title="Collapse sidebar"
                  className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-all text-lg font-bold mt-0.5"
                >
                  {isRtl ? '›' : '‹'}
                </button>
              </div>

              {/* User info */}
              <div>
                <p className="text-xs text-white/80 font-semibold truncate">{user?.name}</p>
                <p className="text-xs text-white/50 truncate">{user?.role}</p>
              </div>

              {/* Language switcher */}
              <div className="flex gap-1.5">
                {(['en', 'ar'] as const).map(l => (
                  <button key={l} onClick={() => setLang(l)}
                    className={`flex-1 py-1 rounded-md text-xs font-semibold transition-all ${
                      lang === l ? 'bg-white text-brand-blue' : 'text-white/50 hover:text-white hover:bg-white/10'
                    }`}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5">
          {navLink('/admin/applications', '📋', t.layout_applications)}

          {user?.role === 'SuperAdmin' && (
            <>
              {/* Settings group */}
              {collapsed ? (
                <Link href="/admin/settings/branches" title={t.layout_settings}
                  className={`flex justify-center px-2 py-2.5 rounded-lg text-sm transition-all ${
                    isSettingsActive ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}>
                  ⚙️
                </Link>
              ) : (
                <div className="pt-2">
                  <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-widest text-white/30 select-none">
                    {t.layout_settings}
                  </p>
                  <div className="space-y-0.5">
                    {settingsNav.map(item => (
                      <Link key={item.href} href={item.href}
                        className={`flex items-center gap-2 pl-6 pr-3 py-2 rounded-lg text-xs transition-all ${
                          pathname === item.href
                            ? 'bg-white/20 text-white font-semibold'
                            : 'text-white/55 hover:text-white hover:bg-white/10'
                        }`}>
                        <span className="w-1 h-1 rounded-full bg-current opacity-60 flex-shrink-0" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className={collapsed ? '' : 'pt-2'}>
                {navLink('/admin/users', '👥', t.layout_users)}
              </div>

              <div className={collapsed ? '' : 'pt-1'}>
                {navLink('/admin/audit-logs', '🗒️', t.layout_auditLogs)}
              </div>
            </>
          )}
        </nav>

        {/* Bottom: sign out */}
        <div className={`border-t border-white/10 ${collapsed ? 'p-2 flex justify-center' : 'p-4'}`}>
          {collapsed ? (
            <button onClick={handleLogout} title={t.layout_signOut}
              className="flex items-center justify-center w-8 h-8 rounded-md text-white/50 hover:text-white hover:bg-white/10 transition-all text-base">
              ⏻
            </button>
          ) : (
            <button onClick={handleLogout}
              className="w-full text-xs text-white/60 hover:text-white transition-colors text-left">
              {t.layout_signOut}
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
