import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { UserFactory } from '#database/factories/user_factory'
import { StudyTrackFactory } from '#database/factories/study_track_factory'
import { LessonFactory } from '#database/factories/lesson_factory'
import { StudyTrackMemberFactory } from '#database/factories/study_track_member_factory'
import { LessonNoteFactory } from '#database/factories/lesson_note_factory'
import { NotificationFactory } from '#database/factories/notification_factory'
import { extractYoutubeVideoId } from '#validators/study_track'

test.group('Database Factories', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('UserFactory creates students and admins with UUID publicId', async ({ assert }) => {
    const student = await UserFactory.apply('student').create()
    const admin = await UserFactory.apply('admin').create()

    assert.equal(student.role, 'student')
    assert.isFalse(student.isAdmin)
    assert.isString(student.publicId)

    assert.equal(admin.role, 'admin')
    assert.isTrue(admin.isAdmin)
    assert.isString(admin.publicId)
  })

  test('StudyTrackFactory and LessonFactory create public, private, and password-protected tracks with valid YouTube lessons', async ({
    assert,
  }) => {
    const admin = await UserFactory.apply('admin').create()
    const student = await UserFactory.apply('student').create()

    const publicTrack = await StudyTrackFactory.apply('public')
      .merge({ userId: admin.id })
      .with('lessons', 3)
      .create()

    const protectedTrack = await StudyTrackFactory.apply('withPassword')
      .merge({ userId: student.id })
      .with('lessons', 2)
      .create()

    await publicTrack.load('lessons')
    await protectedTrack.load('lessons')

    assert.isTrue(publicTrack.isPublic)
    assert.isNull(publicTrack.accessPassword)
    assert.lengthOf(publicTrack.lessons, 3)

    assert.isFalse(protectedTrack.isPublic)
    assert.isNotNull(protectedTrack.accessPassword)
    assert.lengthOf(protectedTrack.lessons, 2)

    for (const lesson of [...publicTrack.lessons, ...protectedTrack.lessons]) {
      assert.isString(lesson.publicId)
      assert.equal(extractYoutubeVideoId(lesson.youtubeUrl), lesson.youtubeVideoId)
    }
  })

  test('StudyTrackMemberFactory, LessonNoteFactory, and NotificationFactory create valid related records', async ({
    assert,
  }) => {
    const owner = await UserFactory.create()
    const guest = await UserFactory.create()
    const track = await StudyTrackFactory.apply('private').merge({ userId: owner.id }).create()
    const lesson = await LessonFactory.merge({ studyTrackId: track.id }).create()

    const member = await StudyTrackMemberFactory.apply('pending')
      .merge({ studyTrackId: track.id, userId: guest.id })
      .create()

    const note = await LessonNoteFactory.merge({ userId: owner.id, lessonId: lesson.id }).create()
    const notif = await NotificationFactory.apply('unread').merge({ userId: owner.id }).create()

    assert.equal(member.status, 'pending')
    assert.isString(note.content)
    assert.isFalse(notif.isRead)
  })
})
