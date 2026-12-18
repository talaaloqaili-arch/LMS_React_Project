import { Award, BookOpenCheck, Check, ClipboardCheck, Footprints, LockKeyhole, Target, Trophy } from 'lucide-react'

const icons = {
  first_step: Footprints,
  first_quiz: ClipboardCheck,
  quiz_master: Target,
  course_completed: BookOpenCheck,
  learning_champion: Trophy,
}

export default function BadgeCard({ badge }) {
  const Icon = icons[badge.key] ?? Award
  const earned = Boolean(badge.earned_at)
  const status = earned ? 'Earned' : 'Locked'
  const percent = badge.key === 'quiz_master'
  return (
    <li className={earned ? 'lr-badge lr-earned' : 'lr-badge'}>
      <div className="lr-badge-top">
        <div className="lr-medal"><Icon size={31} strokeWidth={1.8} /></div>
        <span>{earned ? <Check size={15} /> : <LockKeyhole size={14} />}{status}</span>
      </div>
      <h3>{badge.name}</h3>
      <p>{badge.description}</p>
      <div className="lr-badge-bottom">
        <b>+{badge.points} pts</b>
        {earned ? <time dateTime={badge.earned_at}>{new Date(badge.earned_at).toLocaleDateString('en', { dateStyle: 'medium' })}</time>
          : <span>{percent ? `Best: ${badge.current}%` : `${badge.current} / ${badge.target}`}</span>}
      </div>
      <progress value={badge.current} max={badge.target} aria-label={badge.name} />
    </li>
  )
}
