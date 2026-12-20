import { Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AchievementOverview({ points, badges }) {
  const count = badges.filter(badge => badge.earned_at).length
  const remaining = badges.length - count
  return (
    <section className="lr-hero lr-rewards" aria-label="Achievement summary">
      <div className="lr-trophy"><Trophy size={44} strokeWidth={1.7} /></div>
      <div>
        <h2>{points.toLocaleString()} points</h2>
        <p>{count === badges.length ? 'All badges unlocked' : `${count} of ${badges.length} badges unlocked`}</p>
      </div>
      <div className="lr-collection">
        <progress value={count} max={badges.length} aria-label="Badges unlocked" />
        <p className="lr-collection-caption">
          {remaining === 0 ? 'All badges unlocked' : `${remaining} ${remaining === 1 ? 'badge' : 'badges'} left to unlock`}
        </p>
        <Link className="btn btn-ghost" to="/my-courses">{count ? 'Back to my courses' : 'Start a lesson to earn your first badge'}</Link>
      </div>
    </section>
  )
}
