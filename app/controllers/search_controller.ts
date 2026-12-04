import StudyTrack from '#models/study_track'
import StudyTrackMember from '#models/study_track_member'
import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * SearchController handles global search across users and study tracks
 * from the topbar search bar (both full results page and live suggestions).
 */
export default class SearchController {
  /**
   * Render the global search results page for users and study tracks.
   */
  async index({ request, view, auth }: HttpContext) {
    const currentUser = auth.user!
    const q = (request.input('q') || '').trim()
    const selectedUserId = Number(request.input('userId')) || null
    const lowerQ = q.toLowerCase()
    const likePattern = `%${lowerQ}%`

    let users: Array<{
      id: number
      publicId: string
      fullName: string
      initials: string
      avatarUrl: string | null
      isAdmin: boolean
      tracksCount: number
    }> = []

    let selectedUser: {
      id: number
      publicId: string
      fullName: string
      initials: string
      avatarUrl: string | null
      isAdmin: boolean
    } | null = null

    if (selectedUserId) {
      const foundUser = await User.find(selectedUserId)
      if (foundUser) {
        selectedUser = {
          id: foundUser.id,
          publicId: foundUser.publicId,
          fullName: foundUser.fullName || (foundUser.isAdmin ? 'Administrador' : 'Estudante'),
          initials: foundUser.initials,
          avatarUrl: foundUser.avatarUrl,
          isAdmin: foundUser.isAdmin,
        }
      }
    }

    if (q) {
      const matchedUsers = await User.query()
        .whereRaw("LOWER(COALESCE(full_name, '')) LIKE ?", [likePattern])
        .preload('studyTracks')
        .orderBy('fullName', 'asc')
        .limit(20)

      users = matchedUsers.map((u) => ({
        id: u.id,
        publicId: u.publicId,
        fullName: u.fullName || (u.isAdmin ? 'Administrador' : 'Estudante'),
        initials: u.initials,
        avatarUrl: u.avatarUrl,
        isAdmin: u.isAdmin,
        tracksCount: u.studyTracks.length,
      }))
    }

    const tracksQuery = StudyTrack.query()
      .preload('user')
      .preload('lessons')
      .orderBy('createdAt', 'desc')

    if (selectedUserId) {
      tracksQuery.where('userId', selectedUserId)
    } else if (q) {
      tracksQuery.where((query) => {
        query
          .whereRaw('LOWER(title) LIKE ?', [likePattern])
          .orWhereRaw('LOWER(COALESCE(description, \'\')) LIKE ?', [likePattern])
          .orWhereHas('user', (userQuery) => {
            userQuery.whereRaw("LOWER(COALESCE(full_name, '')) LIKE ?", [likePattern])
          })
      })
    } else {
      tracksQuery.whereRaw('1 = 0')
    }

    const matchedTracks = await tracksQuery.limit(30)
    const memberships = await StudyTrackMember.query().where('userId', currentUser.id)
    const membershipMap = new Map(memberships.map((m) => [m.studyTrackId, m.status]))

    const tracks = matchedTracks.map((track) => {
      const isOwner = track.userId === currentUser.id
      const memberStatus = membershipMap.get(track.id) || null
      const hasJoined = isOwner || memberStatus === 'approved'
      const isLocked =
        !track.isPublic && !isOwner && memberStatus !== 'approved' && !currentUser.isAdmin

      return {
        id: track.id,
        publicId: track.publicId,
        title: track.title,
        description: track.description,
        isPublic: track.isPublic,
        isOwner,
        hasJoined,
        isLocked,
        hasPassword: Boolean(track.accessPassword),
        authorName: track.user ? track.user.fullName || 'Comunidade' : 'Comunidade',
        totalLessons: track.lessons.length,
      }
    })

    return view.render('pages/search/index', {
      q,
      selectedUser,
      users,
      tracks,
    })
  }

  /**
   * Return JSON suggestions for users and study tracks matching `q`.
   */
  async suggest({ request, response }: HttpContext) {
    const q = (request.input('q') || '').trim()
    if (!q) {
      return response.json({ users: [], tracks: [] })
    }

    const likePattern = `%${q.toLowerCase()}%`

    const [matchedUsers, matchedTracks] = await Promise.all([
      User.query()
        .whereRaw("LOWER(COALESCE(full_name, '')) LIKE ?", [likePattern])
        .orderBy('fullName', 'asc')
        .limit(5),
      StudyTrack.query()
        .where((query) => {
          query
            .whereRaw('LOWER(title) LIKE ?', [likePattern])
            .orWhereRaw("LOWER(COALESCE(description, '')) LIKE ?", [likePattern])
            .orWhereHas('user', (userQuery) => {
              userQuery.whereRaw("LOWER(COALESCE(full_name, '')) LIKE ?", [likePattern])
            })
        })
        .preload('user')
        .preload('lessons')
        .orderBy('createdAt', 'desc')
        .limit(5),
    ])

    return response.json({
      users: matchedUsers.map((u) => ({
        id: u.id,
        publicId: u.publicId,
        fullName: u.fullName || (u.isAdmin ? 'Administrador' : 'Estudante'),
        initials: u.initials,
        avatarUrl: u.avatarUrl,
        isAdmin: u.isAdmin,
      })),
      tracks: matchedTracks.map((t) => ({
        id: t.id,
        publicId: t.publicId,
        title: t.title,
        isPublic: t.isPublic,
        lessonsCount: t.lessons.length,
        authorName: t.user ? t.user.fullName || 'Comunidade' : 'Comunidade',
      })),
    })
  }
}
