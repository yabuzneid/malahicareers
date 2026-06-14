'use client'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/admin/AdminLayout'
import { getApplications, getStatuses, getBranches, getSpecialities, exportApplications } from '@/lib/api'
import type { ApplicationList, StatusItem, LookupItem } from '@/types'
import { useLang } from '@/lib/langContext'

type SortKey = 'fullName' | 'mobile' | 'speciality' | 'branch' | 'status' | 'isShortlisted' | 'submittedAt'
type SortDir = 'asc' | 'desc'

export default function ApplicationsPage() {
  const router = useRouter()
  const { t, lang } = useLang()
  const [apps, setApps] = useState<ApplicationList[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [statuses, setStatuses] = useState<StatusItem[]>([])
  const [branches, setBranches] = useState<LookupItem[]>([])
  const [specialities, setSpecialities] = useState<LookupItem[]>([])
  const [filters, setFilters] = useState({ search:'', statusId:'', branchId:'', specialityId:'', isShortlisted:'', fromDate:'', toDate:'' })
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const pageSize = 50

  useEffect(() => {
    Promise.all([getStatuses(), getBranches(), getSpecialities()]).then(([s,b,sp]) => {
      setStatuses(s.data); setBranches(b.data); setSpecialities(sp.data)
    })
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string,unknown> = { page, pageSize }
      if (filters.search) params.search = filters.search
      if (filters.statusId) params.statusId = filters.statusId
      if (filters.branchId) params.branchId = filters.branchId
      if (filters.specialityId) params.specialityId = filters.specialityId
      if (filters.isShortlisted !== '') params.isShortlisted = filters.isShortlisted === 'true'
      if (filters.fromDate) params.fromDate = filters.fromDate
      if (filters.toDate) params.toDate = filters.toDate
      const res = await getApplications(params)
      setApps(res.data.items); setTotal(res.data.total)
    } finally { setLoading(false) }
  }, [page, filters])

  useEffect(() => { load() }, [load])

  const handleExport = async () => {
    const params: Record<string,unknown> = {}
    if (filters.search) params.search = filters.search
    if (filters.statusId) params.statusId = filters.statusId
    const blob = (await exportApplications(params)).data
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'malahi-applications.pdf'; a.click()
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sortedApps = useMemo(() => {
    if (!sortKey) return apps
    return [...apps].sort((a, b) => {
      let av: string | number
      let bv: string | number
      if (sortKey === 'submittedAt') {
        av = new Date(a.submittedAt).getTime()
        bv = new Date(b.submittedAt).getTime()
      } else if (sortKey === 'isShortlisted') {
        av = a.isShortlisted ? 1 : 0
        bv = b.isShortlisted ? 1 : 0
      } else {
        av = String((a as unknown as Record<string, unknown>)[sortKey] ?? '').toLowerCase()
        bv = String((b as unknown as Record<string, unknown>)[sortKey] ?? '').toLowerCase()
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [apps, sortKey, sortDir])

  const totalPages = Math.ceil(total / pageSize)

  const sortIcon = (key: SortKey) => (
    <span className={`ml-1 ${sortKey === key ? 'text-brand-blue' : 'text-brand-blue/30'}`}>
      {sortKey === key ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  )

  const columns: { label: string; key: SortKey | null }[] = [
    { label: t.apps_colNum, key: null },
    { label: t.apps_colFullName, key: 'fullName' },
    { label: t.apps_colMobile, key: 'mobile' },
    { label: t.apps_colSpeciality, key: 'speciality' },
    { label: t.apps_colBranch, key: 'branch' },
    { label: t.apps_colStatus, key: 'status' },
    { label: t.apps_colShortlist, key: 'isShortlisted' },
    { label: t.apps_colSubmitted, key: 'submittedAt' },
    { label: '', key: null },
  ]

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800">{t.apps_title}</h1>
            <p className="text-sm text-gray-500">{t.apps_totalSubmissions(total)}</p>
          </div>
          <button onClick={handleExport} className="btn-primary">{t.apps_exportPdf}</button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <input placeholder={t.apps_search} value={filters.search}
            onChange={e => setFilters(f => ({...f,search:e.target.value}))}
            className="inp col-span-2" />
          <select value={filters.statusId} onChange={e => setFilters(f=>({...f,statusId:e.target.value}))}
            className="inp">
            <option value="">{t.apps_allStatuses}</option>
            {statuses.map(s => <option key={s.id} value={s.id}>{lang === 'ar' ? s.nameAr : s.nameEn}</option>)}
          </select>
          <select value={filters.branchId} onChange={e => setFilters(f=>({...f,branchId:e.target.value}))}
            className="inp">
            <option value="">{t.apps_allBranches}</option>
            {branches.map(b => <option key={b.id} value={b.id}>{lang === 'ar' ? b.nameAr : b.nameEn}</option>)}
          </select>
          <select value={filters.specialityId} onChange={e => setFilters(f=>({...f,specialityId:e.target.value}))}
            className="inp">
            <option value="">{t.apps_allSpecialities}</option>
            {specialities.map(s => <option key={s.id} value={s.id}>{lang === 'ar' ? s.nameAr : s.nameEn}</option>)}
          </select>
          <select value={filters.isShortlisted} onChange={e => setFilters(f=>({...f,isShortlisted:e.target.value}))}
            className="inp">
            <option value="">{t.apps_allShortlisted}</option>
            <option value="true">{t.apps_shortlistedOnly}</option>
            <option value="false">{t.apps_notShortlisted}</option>
          </select>
          <input type="date" value={filters.fromDate} onChange={e => setFilters(f=>({...f,fromDate:e.target.value}))}
            className="inp" />
          <input type="date" value={filters.toDate} onChange={e => setFilters(f=>({...f,toDate:e.target.value}))}
            className="inp" />
          <button onClick={() => {setFilters({search:'',statusId:'',branchId:'',specialityId:'',isShortlisted:'',fromDate:'',toDate:''}); setPage(1)}}
            className="text-sm text-gray-500 hover:text-brand-blue transition-colors">{t.apps_clearFilters}</button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-blue-light border-b border-brand-blue/10">
                <tr>
                  {columns.map((col, i) => (
                    <th key={i}
                      onClick={col.key ? () => handleSort(col.key as SortKey) : undefined}
                      className={`px-4 py-3 text-left text-xs font-semibold text-brand-blue/70 uppercase tracking-wide whitespace-nowrap${col.key ? ' cursor-pointer select-none hover:text-brand-blue transition-colors' : ''}`}
                    >
                      {col.label}{col.key && sortIcon(col.key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={9} className="text-center py-12 text-gray-400">{t.apps_loading}</td></tr>
                ) : sortedApps.length === 0 ? (
                  <tr><td colSpan={9} className="text-center py-12 text-gray-400">{t.apps_noApps}</td></tr>
                ) : sortedApps.map((app,i) => (
                  <tr key={app.id} className="hover:bg-brand-blue-light cursor-pointer transition-colors" onClick={() => router.push(`/admin/applications/${app.id}`)}>
                    <td className="px-4 py-3 text-gray-400 text-xs">{(page-1)*pageSize+i+1}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{app.fullName}</td>
                    <td className="px-4 py-3 text-gray-600 font-mono text-xs">{app.mobile}</td>
                    <td className="px-4 py-3 text-gray-600">{app.speciality}</td>
                    <td className="px-4 py-3 text-gray-600">{app.branch}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-semibold text-white" style={{backgroundColor: app.statusColor}}>{app.status}</span>
                    </td>
                    <td className="px-4 py-3 text-center">{app.isShortlisted ? '⭐' : ''}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(app.submittedAt).toLocaleString(undefined, { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                    </td>
                    <td className="px-4 py-3"><span className="text-brand-blue hover:underline text-xs font-medium">{t.apps_view}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
              <p className="text-xs text-gray-500">{t.apps_page(page, totalPages)} {t.apps_total(total)}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                  className="px-3 py-1 text-xs border border-gray-300 rounded-lg hover:border-brand-blue hover:text-brand-blue disabled:opacity-40 transition-colors">{t.apps_prev}</button>
                <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
                  className="px-3 py-1 text-xs border border-gray-300 rounded-lg hover:border-brand-blue hover:text-brand-blue disabled:opacity-40 transition-colors">{t.apps_next}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
