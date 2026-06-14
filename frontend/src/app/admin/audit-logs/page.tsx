'use client'
import { useState, useEffect, useCallback } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { getAuditLogs } from '@/lib/api'
import { useLang } from '@/lib/langContext'

interface AuditLogEntry {
  id: number
  entityType: string
  entityId: string | null
  action: string
  oldValue: string | null
  newValue: string | null
  adminName: string
  createdAt: string
}

const ACTION_LABELS: Record<string, string> = {
  StatusChanged:          'Status Changed',
  ShortlistToggled:       'Shortlist Toggled',
  NoteAdded:              'Note Added',
  BranchCreated:          'Branch Created',
  BranchUpdated:          'Branch Updated',
  BranchToggled:          'Branch Toggled',
  SpecialityCreated:      'Speciality Created',
  SpecialityUpdated:      'Speciality Updated',
  SpecialityToggled:      'Speciality Toggled',
  ProfessionCreated:      'Profession Created',
  ProfessionUpdated:      'Profession Updated',
  ProfessionToggled:      'Profession Toggled',
  NationalityCreated:     'Nationality Created',
  NationalityUpdated:     'Nationality Updated',
  NationalityToggled:     'Nationality Toggled',
  StatusCreated:          'Status Created',
  StatusUpdated:          'Status Updated',
  StatusToggled:          'Status Toggled',
  EmailTemplateUpdated:   'Email Template Updated',
  SystemSettingUpdated:   'System Setting Updated',
  UserCreated:            'User Created',
  UserActivated:          'User Activated',
  UserDeactivated:        'User Deactivated',
}

const ENTITY_TYPES = ['Application', 'Branch', 'Speciality', 'Profession', 'Nationality', 'Status', 'EmailTemplate', 'SystemSetting', 'User']

const ACTION_COLORS: Record<string, string> = {
  Created:   'bg-brand-green-light text-brand-green',
  Updated:   'bg-brand-yellow-light text-amber-700',
  Toggled:   'bg-brand-blue-light text-brand-blue',
  Changed:   'bg-brand-yellow-light text-amber-700',
  Added:     'bg-brand-green-light text-brand-green',
  Activated: 'bg-brand-green-light text-brand-green',
  Deactivated:'bg-red-100 text-red-600',
}

function actionColor(action: string): string {
  const suffix = Object.keys(ACTION_COLORS).find(k => action.includes(k))
  return suffix ? ACTION_COLORS[suffix] : 'bg-gray-100 text-gray-600'
}

const PAGE_SIZE = 25

export default function AuditLogsPage() {
  const { t } = useLang()
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [entityType, setEntityType] = useState('')
  const [action, setAction] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    const params: Record<string, unknown> = { page, pageSize: PAGE_SIZE }
    if (entityType) params.entityType = entityType
    if (action) params.action = action
    getAuditLogs(params)
      .then(r => { setLogs(r.data.items); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }, [page, entityType, action])

  useEffect(() => { load() }, [load])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const resetFilters = () => { setEntityType(''); setAction(''); setPage(1) }

  return (
    <AdminLayout>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-gray-800">{t.audit_title}</h1>
          <span className="text-sm text-gray-400">{total} entries</span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <select
            value={entityType}
            onChange={e => { setEntityType(e.target.value); setPage(1) }}
            className="inp !w-auto text-sm"
          >
            <option value="">{t.audit_allEntities}</option>
            {ENTITY_TYPES.map(et => (
              <option key={et} value={et}>{et}</option>
            ))}
          </select>

          <select
            value={action}
            onChange={e => { setAction(e.target.value); setPage(1) }}
            className="inp !w-auto text-sm"
          >
            <option value="">{t.audit_allActions}</option>
            {Object.keys(ACTION_LABELS).map(a => (
              <option key={a} value={a}>{ACTION_LABELS[a]}</option>
            ))}
          </select>

          {(entityType || action) && (
            <button onClick={resetFilters} className="text-sm text-gray-400 hover:text-brand-blue transition-colors">
              ✕ Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-gray-400 text-sm">{t.audit_loading}</div>
          ) : logs.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-gray-400 text-sm">{t.audit_noLogs}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{t.audit_colDate}</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.audit_colAdmin}</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.audit_colEntity}</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.audit_colAction}</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.audit_colOldValue}</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.audit_colNewValue}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {logs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-700 whitespace-nowrap">
                        {log.adminName}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-gray-700">{log.entityType}</span>
                        {log.entityId && (
                          <span className="text-gray-400 text-xs ml-1">#{log.entityId}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${actionColor(log.action)} text-xs`}>
                          {ACTION_LABELS[log.action] ?? log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs max-w-[160px] truncate" title={log.oldValue ?? ''}>
                        {log.oldValue ?? <span className="text-gray-200">—</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-700 text-xs max-w-[160px] truncate" title={log.newValue ?? ''}>
                        {log.newValue ?? <span className="text-gray-200">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary !py-1.5 !px-3 !text-xs disabled:opacity-40"
            >
              ← Prev
            </button>
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary !py-1.5 !px-3 !text-xs disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
