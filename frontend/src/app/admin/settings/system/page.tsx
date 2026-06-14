'use client'
import { useState, useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import SettingsLayout from '@/components/admin/SettingsLayout'
import { getSystemSettings, updateSystemSetting } from '@/lib/api'
import { useLang } from '@/lib/langContext'

interface SystemSetting {
  key: string
  value: string
  description?: string
}

export default function SystemSettingsPage() {
  const { t } = useLang()
  const [settings, setSettings] = useState<SystemSetting[]>([])
  const [values, setValues] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<Record<string, boolean>>({})

  const LABELS: Record<string, { label: string; hint: string; placeholder: string }> = {
    upload_path: {
      label: t.sys_uploadPathLabel,
      hint: t.sys_uploadPathHint,
      placeholder: t.sys_uploadPathPlaceholder,
    },
  }

  useEffect(() => {
    getSystemSettings().then(r => {
      setSettings(r.data)
      const initial: Record<string, string> = {}
      r.data.forEach((s: SystemSetting) => { initial[s.key] = s.value })
      setValues(initial)
    })
  }, [])

  const save = async (key: string) => {
    setSaving(s => ({ ...s, [key]: true }))
    try {
      await updateSystemSetting(key, values[key] ?? '')
      toast.success(t.sys_saved)
      setSettings(prev => prev.map(s => s.key === key ? { ...s, value: values[key] } : s))
    } catch {
      toast.error(t.sys_failed)
    } finally {
      setSaving(s => ({ ...s, [key]: false }))
    }
  }

  const isDirty = (key: string) => {
    const original = settings.find(s => s.key === key)?.value ?? ''
    return values[key] !== original
  }

  return (
    <SettingsLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />

      <h1 className="text-xl font-bold text-gray-800 mb-6">{t.sys_title}</h1>

      <div className="space-y-4">
        {settings.map(setting => {
          const meta = LABELS[setting.key]
          const dirty = isDirty(setting.key)
          return (
            <div key={setting.key} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="mb-3">
                <label className="block text-sm font-semibold text-gray-800 mb-0.5">
                  {meta?.label ?? setting.key}
                </label>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {meta?.hint ?? setting.description}
                </p>
              </div>

              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    value={values[setting.key] ?? ''}
                    onChange={e => setValues(v => ({ ...v, [setting.key]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && dirty && save(setting.key)}
                    placeholder={meta?.placeholder ?? setting.key}
                    className="inp font-mono text-sm"
                  />
                  {values[setting.key] && (
                    <p className="mt-1.5 text-xs text-gray-400">
                      <span className="font-medium text-gray-500">{t.sys_resolvedAs} </span>
                      {values[setting.key].match(/^([A-Za-z]:\\|\/|\\\\)/)
                        ? values[setting.key]
                        : `{app_root}/${values[setting.key]}`}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => save(setting.key)}
                  disabled={!dirty || saving[setting.key]}
                  className="btn-primary whitespace-nowrap"
                >
                  {saving[setting.key] ? t.saving : t.save}
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-gray-400">{t.sys_current}</span>
                <code className="text-xs bg-brand-blue-light text-brand-blue px-2 py-0.5 rounded font-mono">
                  {setting.value || t.sys_notSet}
                </code>
                {dirty && (
                  <span className="text-xs text-amber-600 font-medium">{t.sys_unsaved}</span>
                )}
              </div>
            </div>
          )
        })}

        {settings.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 px-5 py-10 text-center text-gray-400 text-sm">
            {t.sys_noSettings}
          </div>
        )}
      </div>
    </SettingsLayout>
  )
}
