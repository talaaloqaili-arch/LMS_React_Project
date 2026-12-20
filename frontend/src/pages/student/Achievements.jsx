import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import AchievementOverview from './learning/AchievementOverview'
import BadgeCard from './learning/BadgeCard'
import LearningHeader from './learning/LearningHeader'

// The points and the badges of the student. The backend gives them when he finishes lessons and quizzes.
export default function Achievements() {
  const { data, loading, error, reload } = useData('/v1/student/achievements')

  return (
    <main className="container page student-learning-page">
      <LearningHeader title="My achievements" />
      {loading && <PageState text="Loading my achievements" />}
      {error && <LoadError error={error} reload={reload} />}
      {data && (
        <>
          <AchievementOverview points={data.data.points} badges={data.data.badges} />
          <div className="lr-section"><h2>Badge collection</h2><small>Each badge awards points once</small></div>
          <ul className="lr-badges">
            {data.data.badges.map((badge) => <BadgeCard key={badge.key} badge={badge} />)}
          </ul>
        </>
      )}
    </main>
  )
}
