const STATUS_COLORS = {
  'Reported':    'bg-red-100 text-red-700',
  'In Progress': 'bg-yellow-100 text-yellow-700',
  'Resolved':    'bg-green-100 text-green-700',
}

export default function IssueModal({ issue, onClose, onUpvote }) {
  const voted    = JSON.parse(localStorage.getItem('votedIssues') || '{}')
  const hasVoted = !!voted[issue._id]

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        {issue.imageUrl && (
          <img src={issue.imageUrl} alt="Issue" className="w-full h-48 object-cover" />
        )}

        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{issue.tag}</h2>
              {issue.landmark && (
                <p className="text-sm text-gray-500 mt-0.5">📍 {issue.landmark}</p>
              )}
            </div>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[issue.status]}`}>
              {issue.status}
            </span>
          </div>

          <p className="text-sm text-gray-700 mb-4">{issue.description}</p>

          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {new Date(issue.createdAt).toLocaleDateString()}
            </span>
            <button
              onClick={() => onUpvote(issue._id)}
              disabled={hasVoted}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition
                ${hasVoted
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
            >
              👍 {issue.upvotes} {hasVoted ? '(voted)' : 'Upvote'}
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-white bg-black/40 rounded-full w-7 h-7 flex items-center justify-center text-sm hover:bg-black/60"
        >
          ✕
        </button>
      </div>
    </div>
  )
}