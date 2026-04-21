import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const TAGS     = ['All','Potholes','Broken street lights','Garbage dumping',
                  'Water leakage','Road damage','Fallen trees','Other']
const STATUSES = ['All','Reported','In Progress','Resolved']

const STATUS_COLORS = {
  'Reported':    'bg-red-100 text-red-700',
  'In Progress': 'bg-yellow-100 text-yellow-700',
  'Resolved':    'bg-green-100 text-green-700',
}

export default function AdminDashboard() {
  const [issues, setIssues]   = useState([])
  const [filters, setFilters] = useState({ tag: 'All', status: 'All', sort: 'newest' })
  const navigate = useNavigate()

  const token = localStorage.getItem('adminToken')
  const admin = JSON.parse(localStorage.getItem('adminInfo') || '{}')

  useEffect(() => {
    if (!token) return navigate('/admin')
    fetchIssues()
  }, [filters])

  const fetchIssues = async () => {
    const params = {}
    if (filters.tag    !== 'All') params.tag    = filters.tag
    if (filters.status !== 'All') params.status = filters.status
    if (filters.sort   === 'upvotes') params.sort = 'upvotes'

    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/issues', {
        headers: { Authorization: `Bearer ${token}` },
        params
      })
      setIssues(data)
    } catch (err) {
      if (err.response?.status === 401) navigate('/admin')
    }
  }

  const updateStatus = async (id, status) => {
    await axios.put(
      `http://localhost:5000/api/admin/issues/${id}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    fetchIssues()
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminInfo')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">🏛️ Admin Dashboard</h1>
          <p className="text-sm text-gray-500">{admin.state} · {admin.govEmail}</p>
        </div>
        <button onClick={logout} className="text-sm text-red-600 hover:underline">Logout</button>
      </div>

      <div className="px-6 py-4 flex flex-wrap gap-3 bg-white border-b">
        <select
          value={filters.tag}
          onChange={e => setFilters({...filters, tag: e.target.value})}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {TAGS.map(t => <option key={t}>{t}</option>)}
        </select>

        <select
          value={filters.status}
          onChange={e => setFilters({...filters, status: e.target.value})}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>

        <select
          value={filters.sort}
          onChange={e => setFilters({...filters, sort: e.target.value})}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="newest">Sort: Newest</option>
          <option value="upvotes">Sort: Most Upvoted</option>
        </select>

        <span className="ml-auto text-sm text-gray-500 self-center">{issues.length} issues</span>
      </div>

      <div className="px-6 py-4 overflow-x-auto">
        <table className="w-full text-sm bg-white rounded-xl shadow overflow-hidden">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium">Landmark</th>
              <th className="px-4 py-3 font-medium">Upvotes</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Update</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {issues.map(issue => (
              <tr key={issue._id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 font-medium text-gray-800">{issue.tag}</td>
                <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{issue.description}</td>
                <td className="px-4 py-3 text-gray-500">{issue.landmark || '—'}</td>
                <td className="px-4 py-3 text-center font-semibold text-blue-600">{issue.upvotes}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[issue.status]}`}>
                    {issue.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={issue.status}
                    onChange={e => updateStatus(issue._id, e.target.value)}
                    className="border border-gray-300 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  >
                    <option>Reported</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-gray-400 whitespace-nowrap">
                  {new Date(issue.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {issues.length === 0 && (
          <div className="text-center py-16 text-gray-400">No issues found for the selected filters.</div>
        )}
      </div>
    </div>
  )
}