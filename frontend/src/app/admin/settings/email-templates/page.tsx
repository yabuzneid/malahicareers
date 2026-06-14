'use client'
import { useState, useEffect } from 'react'
import SettingsLayout from '@/components/admin/SettingsLayout'
import { getEmailTemplates, updateEmailTemplate } from '@/lib/api'
import type { EmailTemplateItem } from '@/types'
import toast, { Toaster } from 'react-hot-toast'
import { useLang } from '@/lib/langContext'

export default function EmailTemplatesPage() {
  const { t } = useLang()
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([])

  const load = () => getEmailTemplates().then(r => setTemplates(r.data))
  useEffect(() => { load() }, [])

  const save = async (tmpl: EmailTemplateItem) => {
    try {
      await updateEmailTemplate(tmpl.id, { subject: tmpl.subject, body: tmpl.body })
      toast.success(t.emailTpl_saved)
    } catch { toast.error(t.emailTpl_failed) }
  }

  return (
    <SettingsLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />

      <h1 className="text-xl font-bold text-gray-800 mb-6">{t.emailTpl_title}</h1>

      <div className="space-y-5">
        {templates.map(tmpl => (
          <div key={tmpl.id} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs bg-brand-blue-light text-brand-blue px-2 py-0.5 rounded font-mono font-semibold">{tmpl.key}</span>
              <span className="text-xs bg-brand-green-light text-brand-green px-2 py-0.5 rounded font-semibold">{tmpl.language.toUpperCase()}</span>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-500 mb-1">{t.emailTpl_subject}</label>
              <input
                value={tmpl.subject}
                onChange={e => setTemplates(ts => ts.map(x => x.id === tmpl.id ? { ...x, subject: e.target.value } : x))}
                className="inp"
                dir={tmpl.language === 'ar' ? 'rtl' : 'ltr'}
              />
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-500 mb-1">{t.emailTpl_body}</label>
              <textarea
                rows={6}
                value={tmpl.body}
                onChange={e => setTemplates(ts => ts.map(x => x.id === tmpl.id ? { ...x, body: e.target.value } : x))}
                className="inp resize-none"
                dir={tmpl.language === 'ar' ? 'rtl' : 'ltr'}
              />
            </div>

            <button onClick={() => save(tmpl)} className="btn-primary">{t.emailTpl_save}</button>
          </div>
        ))}
      </div>
    </SettingsLayout>
  )
}
