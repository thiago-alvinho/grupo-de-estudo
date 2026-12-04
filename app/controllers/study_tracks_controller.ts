import studyTrackService from '#services/study_track_service'
import { uuidParamValidator } from '#validators/params'
import { studyTrackValidator } from '#validators/study_track'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * StudyTracksController handles HTTP requests for study tracks,
 * delegating domain logic, progress calculation, and pagination to StudyTrackService.
 */
export default class StudyTracksController {
  /**
   * List study tracks that the logged-in user created or joined (paginated).
   */
  async index({ auth, request, view }: HttpContext) {
    const user = auth.user!
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const { tracks, paginator, summary } = await studyTrackService.listUserTracks(user, page, 12)

    paginator.baseUrl(request.url())

    return view.render('pages/tracks/index', {
      tracks,
      paginator,
      summary,
    })
  }

  /**
   * Explore all study tracks created on the platform (paginated).
   */
  async explore({ auth, request, view }: HttpContext) {
    const user = auth.user!
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const { tracks, paginator } = await studyTrackService.exploreTracks(user, page, 12)

    paginator.baseUrl(request.url())

    return view.render('pages/tracks/explore', {
      tracks,
      paginator,
    })
  }

  /**
   * Show the form for creating a new study track.
   */
  async create({ view }: HttpContext) {
    return view.render('pages/tracks/create')
  }

  /**
   * Store a newly created study track in the database.
   */
  async store({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(studyTrackValidator)
    const track = await studyTrackService.createTrack(user, payload)

    session.flash(
      'success',
      track.isPublic
        ? 'Trilha pública criada com sucesso! Todos os estudantes da plataforma poderão estudar por ela.'
        : 'Trilha privada criada com sucesso! Adicione os vídeos do YouTube abaixo.'
    )
    return response.redirect().withQs(false).toRoute('tracks.show', { uuid: track.publicId })
  }

  /**
   * Display a single study track or its unlock/request screen if private.
   */
  async show({ params, request, view, auth }: HttpContext) {
    const user = auth.user!
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })
    const result = await studyTrackService.getTrackShowContext(uuid, user, request.input('lesson'))

    if (result.needsUnlock) {
      return view.render('pages/tracks/unlock', {
        track: result.track,
        membership: result.membership,
        hasPassword: result.hasPassword,
        lessonsCount: result.lessonsCount,
      })
    }

    return view.render('pages/tracks/show', {
      track: result.track,
      isOwner: result.isOwner,
      isMember: result.isMember,
      canManage: result.canManage,
      lessons: result.lessons,
      activeLesson: result.activeLesson,
      activeNote: result.activeNote,
      totalLessons: result.totalLessons,
      completedLessons: result.completedLessons,
      progressPercent: result.progressPercent,
      pendingMembers: result.pendingMembers,
      approvedMembers: result.approvedMembers,
      transferCandidates: result.transferCandidates,
    })
  }

  /**
   * Show the form for editing an existing study track.
   */
  async edit({ params, request, view, auth }: HttpContext) {
    const user = auth.user!
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })
    const data = await studyTrackService.getTrackForEdit(uuid, user)

    return view.render('pages/tracks/edit', data)
  }

  /**
   * Update the study track title, description, and visibility.
   */
  async update({ params, request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })
    const payload = await request.validateUsing(studyTrackValidator)
    const track = await studyTrackService.updateTrack(uuid, user, payload)

    session.flash('success', 'Trilha atualizada com sucesso!')
    return response.redirect().withQs(false).toRoute('tracks.show', { uuid: track.publicId })
  }

  /**
   * Delete a study track and all its lessons.
   */
  async destroy({ params, request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })
    await studyTrackService.deleteTrack(uuid, user)

    session.flash('success', 'Trilha de estudo excluída.')
    return response.redirect().withQs(false).toRoute('tracks.index')
  }
}
