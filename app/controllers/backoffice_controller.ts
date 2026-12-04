import User from '#models/user'
import Lesson from '#models/lesson'
import StudyTrack from '#models/study_track'
import { uuidParamValidator } from '#validators/params'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * BackofficeController handles administrator actions for managing
 * users and videos across the entire platform.
 */
export default class BackofficeController {
  /**
   * List all users registered on the platform with their statistics (paginated).
   */
  async users({ request, view }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)

    const [paginator, totalUsersResult, totalAdminsResult] = await Promise.all([
      User.query()
        .preload('studyTracks')
        .preload('lessonProgresses')
        .orderBy('createdAt', 'desc')
        .paginate(page, 15),
      User.query().count('* as total'),
      User.query().where('role', 'admin').count('* as total'),
    ])

    paginator.baseUrl(request.url())

    const totalUsers = Number(totalUsersResult[0]?.$extras.total || 0)
    const totalAdmins = Number(totalAdminsResult[0]?.$extras.total || 0)

    const stats = {
      totalUsers,
      totalAdmins,
      totalStudents: Math.max(0, totalUsers - totalAdmins),
    }

    const usersWithStats = paginator.all().map((u) => ({
      id: u.id,
      publicId: u.publicId,
      fullName: u.fullName || 'Sem nome informado',
      email: u.email,
      role: u.role,
      isAdmin: u.isAdmin,
      initials: u.initials,
      createdAt: u.createdAt,
      tracksCount: u.studyTracks.length,
      completedLessonsCount: u.lessonProgresses.length,
    }))

    return view.render('pages/admin/users/index', {
      users: usersWithStats,
      paginator,
      stats,
    })
  }

  /**
   * Toggle a user's role between 'student' and 'admin'.
   */
  async toggleRole({ params, request, auth, response, session }: HttpContext) {
    const currentUser = auth.user!
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })
    const targetUser = await User.query().where('publicId', uuid).firstOrFail()

    if (currentUser.id === targetUser.id) {
      session.flash('error', 'Você não pode alterar seu próprio nível de acesso.')
      return response.redirect().toRoute('admin.users')
    }

    const nextRole = targetUser.role === 'admin' ? 'student' : 'admin'
    targetUser.role = nextRole
    await targetUser.save()

    session.flash(
      'success',
      `Papel do usuário ${targetUser.email} atualizado para ${nextRole === 'admin' ? 'Administrador' : 'Estudante'}.`
    )
    return response.redirect().toRoute('admin.users')
  }

  /**
   * List all videos (lessons) registered across the platform with filtering (paginated).
   */
  async videos({ request, view }: HttpContext) {
    const q = (request.input('q') || '').trim().toLowerCase()
    const trackId = request.input('trackId')
    const page = Math.max(1, Number(request.input('page', 1)) || 1)

    const query = Lesson.query()
      .preload('studyTrack', (tQuery) => {
        tQuery.preload('user')
      })
      .orderBy('createdAt', 'desc')

    if (trackId) {
      query.where('studyTrackId', trackId)
    }

    if (q) {
      const likePattern = `%${q}%`
      query.where((subQuery) => {
        subQuery
          .whereRaw('LOWER(title) LIKE ?', [likePattern])
          .orWhereHas('studyTrack', (trackQuery) => {
            trackQuery.whereRaw('LOWER(title) LIKE ?', [likePattern])
          })
      })
    }

    const [paginator, totalVideosResult, tracks] = await Promise.all([
      query.paginate(page, 15),
      Lesson.query().count('* as total'),
      StudyTrack.query().orderBy('title', 'asc'),
    ])

    paginator.baseUrl(request.url())

    const stats = {
      totalVideos: Number(totalVideosResult[0]?.$extras.total || 0),
      totalTracks: tracks.length,
    }

    return view.render('pages/admin/lessons/index', {
      lessons: paginator.all(),
      paginator,
      tracks,
      selectedTrackId: trackId,
      searchTerm: q,
      stats,
    })
  }

  /**
   * Delete a video directly from the BackOffice.
   */
  async destroyVideo({ params, request, response, session }: HttpContext) {
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })
    const lesson = await Lesson.query().where('publicId', uuid).firstOrFail()
    const title = lesson.title
    await lesson.delete()

    session.flash('success', `Vídeo "${title}" excluído do sistema.`)
    return response.redirect().toRoute('admin.videos')
  }
}
