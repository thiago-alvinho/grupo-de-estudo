import factory from '@adonisjs/lucid/factories'
import Lesson from '#models/lesson'
import { StudyTrackFactory } from '#database/factories/study_track_factory'
import { VERIFIED_YOUTUBE_VIDEOS } from '#database/factories/youtube_catalog'

let lessonSequence = 0

export const LessonFactory = factory
  .define(Lesson, async ({ faker }) => {
    lessonSequence += 1
    const selected = faker.helpers.arrayElement([...VERIFIED_YOUTUBE_VIDEOS])

    return {
      title: selected.title,
      youtubeUrl: selected.youtubeUrl,
      youtubeVideoId: selected.youtubeVideoId,
      position: lessonSequence,
    }
  })
  .relation('studyTrack', () => StudyTrackFactory)
  .build()
