import factory from '@adonisjs/lucid/factories'
import StudyTrackMember from '#models/study_track_member'
import { StudyTrackFactory } from '#database/factories/study_track_factory'
import { UserFactory } from '#database/factories/user_factory'

export const StudyTrackMemberFactory = factory
  .define(StudyTrackMember, async () => {
    return {
      status: 'approved',
    }
  })
  .state('approved', (member) => {
    member.status = 'approved'
  })
  .state('pending', (member) => {
    member.status = 'pending'
  })
  .state('rejected', (member) => {
    member.status = 'rejected'
  })
  .relation('studyTrack', () => StudyTrackFactory)
  .relation('user', () => UserFactory)
  .build()
