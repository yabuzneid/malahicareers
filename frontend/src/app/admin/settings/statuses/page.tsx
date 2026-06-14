'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import SettingsLayout from '@/components/admin/SettingsLayout'
import { getStatuses, createStatus, updateStatus, toggleStatus } from '@/lib/api'
import type { StatusItem } from '@/types'
import { useLang } from '@/lib/langContext'

export default function StatusesPage() {
  const { t } = useLang()
  const [items, setItems] = useState<StatusItem[]>([])
  const [formEn, setFormEn] = useState('')
  const [formAr, setFormAr] = useState('')
  const [formColor, setFormColor] = useState('#6B7280')
  const [formActive, setFormActive] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const reload = useCallback(() => {
    getStatuses().then(r => setItems(r.data)).catch(() => toast.error(t.lookup_failedLoad))
  }, [t])

  useEffect(() => { reload() }, [reload])

  const clearForm = () => { setFormEn(''); setFormAr(''); setFormColor('#6B7280'); setFormActive(true); setEditId(null) }

  const startEdit = (item: StatusItem) => {
    setFormEn(item.nameEn)
    setFormAr(item.nameAr)
    setFormColor(item.badgeColor)
    setFormActive(item.isActive)
    setEditId(item.id)
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = async () => {
    if (!formEn.trim() || !formAr.trim()) { toast.error(t.lookup_bothRequired); return }
    setSaving(true)
    try {
      if (editId !== null) {
        await updateStatus(editId, { nameEn: formEn.trim(), nameAr: formAr.trim(), badgeColor: formColor })
        const original = items.find(i => i.id === editId)
        if (original && original.isActive !== formActive) await toggleStatus(editId)
        toast.success(t.lookup_updated)
      } else {
        await createStatus({ nameEn: formEn.trim(), nameAr: formAr.trim(), badgeColor: formColor })
        toast.success(t.statuses_added)
      }
      clearForm(); reload()
    } catch { toast.error(editId !== null ? t.lookup_failedUpdate : t.lookup_failedAdd) }
    finally { setSaving(false) }
  }

  const isEditing = editId !== null

  return (
    <SettingsLayout>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Montserrat, Tajawal, sans-serif', fontWeight: '600' },
        success: { style: { background: '#36A680', color: 'white' } },
        error: { style: { background: '#ef4444', color: 'white' } },
      }} />

      <h1 className="text-xl font-bold text-gray-800 mb-6">{t.statuses_title}</h1>

      {/* Add / Edit form */}
      <div ref={formRef} className={`bg-white rounded-xl border p-5 mb-4 transition-colors ${isEditing ? 'border-brand-blue shadow-card' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-brand-blue/60 uppercase tracking-wide">
            {isEditing ? t.statuses_editTitle : t.statuses_addTitle}
          </p>
          {isEditing && (
            <button onClick={clearForm} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
              {t.lookup_cancel}
            </button>
          )}
        </div>

        <div className="flex gap-3 items-center">
          <input
            placeholder={t.lookup_nameEn}
            value={formEn}
            onChange={e => setFormEn(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            className="inp flex-1"
          />
          <input
            placeholder={t.lookup_nameAr}
            value={formAr}
            onChange={e => setFormAr(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            dir="rtl"
            className="inp flex-1"
          />
          <div className="flex items-center gap-2 flex-shrink-0">
            <input
              type="color"
              value={formColor}
              onChange={e => setFormColor(e.target.value)}
              className="w-10 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5"
            />
            <span
              className="px-2.5 py-1 rounded-full text-xs font-semibold text-white whitespace-nowrap"
              style={{ backgroundColor: formColor }}
            >
              Preview
            </span>
          </div>
          <button onClick={handleSubmit} disabled={saving} className="btn-primary whitespace-nowrap">
            {saving
              ? (isEditing ? t.lookup_saving : t.lookup_adding)
              : isEditing ? t.lookup_saveChanges : t.lookup_addBtn}
          </button>
        </div>

        {isEditing && (
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
            <span className="text-xs font-medium text-gray-600">{t.lookup_status}</span>
            <button
              type="button"
              onClick={() => setFormActive(a => !a)}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                formActive
                  ? 'bg-brand-green-light text-brand-green ring-1 ring-brand-green/30'
                  : 'bg-gray-100 text-gray-500 ring-1 ring-gray-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${formActive ? 'bg-brand-green' : 'bg-gray-400'}`} />
              {formActive ? t.lookup_active : t.lookup_inactive}
            </button>
            <span className="text-xs text-gray-400">{t.lookup_clickToggle}</span>
          </div>
        )}
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {items.length === 0 && (
          <p className="text-sm text-gray-400 px-5 py-6 text-center">{t.statuses_noItems}</p>
        )}
        {items.map(item => (
          <div key={item.id} className={`flex items-center justify-between px-5 py-3.5 transition-colors ${editId === item.id ? 'bg-brand-blue-light' : ''}`}>
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="px-2.5 py-1 rounded-full text-xs font-semibold text-white flex-shrink-0"
                style={{ backgroundColor: item.badgeColor }}
              >
                {item.nameEn}
              </span>
              <p className="text-xs text-gray-400" dir="rtl">{item.nameAr}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`badge ${
                item.isActive
                  ? 'bg-brand-green-light text-brand-green'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {item.isActive ? t.lookup_active : t.lookup_inactive}
              </span>
              <button
                onClick={() => editId === item.id ? clearForm() : startEdit(item)}
                className={`text-xs px-3 py-1 rounded-lg border font-medium transition-colors ${
                  editId === item.id
                    ? 'border-brand-blue bg-brand-blue text-white'
                    : 'border-gray-200 text-gray-600 hover:bg-brand-blue-light hover:border-brand-blue hover:text-brand-blue'
                }`}
              >
                {editId === item.id ? t.lookup_editing : t.lookup_edit}
              </button>
            </div>
          </div>
        ))}
      </div>
    </SettingsLayout>
  )
}
