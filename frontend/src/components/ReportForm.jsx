import { useState } from 'react'
import axios from 'axios'

const TAGS = ['Potholes','Broken street lights','Garbage dumping',
              'Water leakage','Road damage','Fallen trees','Other']

export default function ReportForm({ position, onClose, onSubmit }) {
  const [form, setForm]       = useState({ tag: TAGS[0], description: '', landmark: '' })
  const [image, setImage]     = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!position) return setError('Location unavailable. Please enable GPS.')
    setLoading(true)
    setError('')

    const fd = new FormData()
    fd.append('tag',         form.tag)
    fd.append('description', form.description)
    fd.append('landmark',    form.landmark)
    fd.append('lat',         position.lat)
    fd.append('lng',         position.lng)
    if (image) fd.append('image', image)

    try {
      await axios.post('http://localhost:5000/api/issues', fd)
      onSubmit()
    } catch (err) {
      if (err.response?.status === 409) {
        setError(err.response.data.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold">Report an Issue</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.tag}
              onChange={e => setForm({...form, tag: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {TAGS.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              required rows={3}
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Describe the issue..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Landmark</label>
            <input
              type="text"
              value={form.landmark}
              onChange={e => setForm({...form, landmark: e.target.value})}
              placeholder="Near bus stop, opposite park..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
            <input
              type="file" accept="image/*"
              onChange={e => setImage(e.target.files[0])}
              className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-blue-50 file:text-blue-700"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-xl transition"
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </div>
  )
}