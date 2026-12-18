import { useStudentAchievements } from './studentAchievementsApi'
import LearningPage from './learning/LearningPage'
import AchievementOverview from './learning/AchievementOverview'
import BadgeCard from './learning/BadgeCard'

export default function Achievements() {
  const resource = useStudentAchievements()
  return (
    <LearningPage title="My achievements" resource={resource}>
      {({ points, badges }) => badges.length ? (
        <>
          <AchievementOverview points={points} badges={badges} />
          <div className="lr-section"><h2>Badge collection</h2><small>Each badge awards points once.</small></div>
          <ul className="lr-badges">
            {badges.map(badge => <BadgeCard key={badge.key} badge={badge} />)}
          </ul>
        </>
      ) : <p className="page-state">No badges are available yet.</p>}
    </LearningPage>
  )
}
