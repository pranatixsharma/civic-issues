import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import axios from 'axios'
import ReportForm from '../components/ReportForm'
import IssueModal from '../components/IssueModal'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

function RecenterMap({ lat, lng }) {
  const map = useMap()
  useEffect(() => { if (lat && lng) map.setView([lat, lng], 17) }, [lat, lng])
  return null
}

const TAG_COLORS = {
  'Potholes':             '#ef4444',
  'Broken street lights': '#f97316',
  'Garbage dumping':      '#eab308',
  'Water leakage':        '#3b82f6',
  'Road damage':          '#8b5cf6',
  'Fallen trees':         '#22c55e',
  'Other':                '#6b7280',
}

function coloredIcon(tag) {
  const color = TAG_COLORS[tag] || '#6b7280'
  return L.divIcon({
    className: '',
    html: `<div style="background:${color};width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4)"></div>`,
    iconSize: [14, 14], iconAnchor: [7, 7]
  })
}

export default function Home() {
  const [position, setPosition]      = useState(null)
  const [issues, setIssues]          = useState([])
  const [selectedIssue, setSelected] = useState(null)
  const [showReport, setShowReport]  = useState(false)
  const [error, setError]            = useState('')

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords
        setPosition({ lat, lng })
        fetchNearby(lat, lng)
      },
      () => setError('Location permission denied. Please enable location access.')
    )
  }, [])

  const fetchNearby = async (lat, lng) => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/issues/nearby?lat=${lat}&lng=${lng}`)
      setIssues(data)
    } catch (err) {
      console.error('Failed to fetch issues:', err)
    }
  }

  const handleUpvote = async (id) => {
    const voted = JSON.parse(localStorage.getItem('votedIssues') || '{}')
    if (voted[id]) return alert('You have already upvoted this issue.')
    const { data } = await axios.put(`http://localhost:5000/api/issues/${id}/upvote`)
    voted[id] = true
    localStorage.setItem('votedIssues', JSON.stringify(voted))
    setIssues(prev => prev.map(i => i._id === id ? data : i))
    if (selectedIssue?._id === id) setSelected(data)
  }

  return (
    <div className="relative w-screen h-screen">
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-red-100 text-red-700 px-4 py-2 rounded-lg shadow">
          {error}
        </div>
      )}

      <a href="/admin"
         className="absolute top-4 right-4 z-[1000] bg-white text-gray-700 text-sm px-3 py-2 rounded-lg shadow hover:bg-gray-50">
        🔐 Admin Login
      </a>

      <MapContainer
        center={position ? [position.lat, position.lng] : [20.5937, 78.9629]}
        zoom={5}
        className="w-full h-full z-0"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />

        {position && (
          <>
            <RecenterMap lat={position.lat} lng={position.lng} />
            <Marker
              position={[position.lat, position.lng]}
              icon={L.divIcon({
                className: '',
                html: `<div style="background:#2563eb;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
                iconSize: [16, 16], iconAnchor: [8, 8]
              })}
            >
              <Popup>You are here</Popup>
            </Marker>

            <Circle
              center={[position.lat, position.lng]}
              radius={100}
              pathOptions={{
                color: '#2563eb',
                fillColor: '#2563eb',
                fillOpacity: 0.05,
                dashArray: '6 6',
                weight: 2
              }}
            />
          </>
        )}

        {issues.map(issue => (
          <Marker
            key={issue._id}
            position={[issue.location.coordinates[1], issue.location.coordinates[0]]}
            icon={coloredIcon(issue.tag)}
            eventHandlers={{ click: () => setSelected(issue) }}
          />
        ))}
      </MapContainer>

      <button
        onClick={() => setShowReport(true)}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-full shadow-lg flex items-center gap-2 transition"
      >
        <span className="text-xl">＋</span> Report an Issue
      </button>

      {selectedIssue && (
        <IssueModal
          issue={selectedIssue}
          onClose={() => setSelected(null)}
          onUpvote={handleUpvote}
        />
      )}

      {showReport && (
        <ReportForm
          position={position}
          onClose={() => setShowReport(false)}
          onSubmit={() => {
            setShowReport(false)
            position && fetchNearby(position.lat, position.lng)
          }}
        />
      )}
    </div>
  )
}