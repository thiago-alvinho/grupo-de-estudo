import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import StudyTrack from '#models/study_track'
import StudyTrackMember from '#models/study_track_member'
import ProfileService from '#services/profile_service'
import { profileValidator } from '#validators/user'

test.group('User Profiles', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('profileValidator validates fullName and status length', async ({ assert }) => {
    const valid = await profileValidator.validate({
      fullName: 'Maria Silva',
      status: 'Estudando Estruturas de Dados',
    })
    assert.equal(valid.fullName, 'Maria Silva')
    assert.equal(valid.status, 'Estudando Estruturas de Dados')

    await assert.rejects(() =>
      profileValidator.validate({
        status: 'a'.repeat(141),
      })
    )
  })

  test('ProfileService updates status, fullName, and clears avatar when requested', async ({
    assert,
  }) => {
    const user = await User.create({
      fullName: 'Ana Souza',
      email: 'ana.profile@example.com',
      password: 'password123',
      avatarUrl: '/uploads/avatars/nonexistent.png',
    })

    await ProfileService.updateProfile(user, {
      fullName: 'Ana Carolina Souza',
      status: 'Focada em AdonisJS',
      removeAvatar: true,
    })

    await user.refresh()
    assert.equal(user.fullName, 'Ana Carolina Souza')
    assert.equal(user.status, 'Focada em AdonisJS')
    assert.isNull(user.avatarUrl)
  })

  test('ProfileService respects track privacy when viewing another user profile', async ({
    assert,
  }) => {
    const owner = await User.create({
      fullName: 'Dono da Trilha',
      email: 'owner.profile@example.com',
      password: 'password123',
    })

    const visitor = await User.create({
      fullName: 'Visitante',
      email: 'visitor.profile@example.com',
      password: 'password123',
    })

    const publicTrack = await StudyTrack.create({
      userId: owner.id,
      title: 'Trilha Pública',
      isPublic: true,
    })

    const privateSharedTrack = await StudyTrack.create({
      userId: owner.id,
      title: 'Trilha Privada Compartilhada',
      isPublic: false,
    })

    await StudyTrack.create({
      userId: owner.id,
      title: 'Trilha Privada Secreta',
      isPublic: false,
    })

    await StudyTrackMember.create({
      studyTrackId: privateSharedTrack.id,
      userId: visitor.id,
      status: 'approved',
    })

    const ownerView = await ProfileService.getProfileTracks(owner, owner)
    assert.equal(ownerView.totalTracks, 3)

    const visitorView = await ProfileService.getProfileTracks(owner, visitor)
    assert.equal(visitorView.totalTracks, 2)
    const visibleIds = visitorView.tracks.map((t) => t.id)
    assert.includeMembers(visibleIds, [publicTrack.id, privateSharedTrack.id])
  })
})
