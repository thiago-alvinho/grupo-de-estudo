import Lesson from '#models/lesson'
import LessonProgress from '#models/lesson_progress'
import StudyTrack from '#models/study_track'
import StudyTrackMember from '#models/study_track_member'
import { uuidParamValidator } from '#validators/params'
import { catalogVideoValidator, extractYoutubeVideoId } from '#validators/study_track'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * VideosCatalogController provides student-facing features to browse,
 * search, detail, and submit videos.
 */
export default class VideosCatalogController {
  /**
   * Search and explore videos accessible to the current user (paginated).
   */
  async index({ request, view, auth }: HttpContext) {
    const user = auth.user!
    const q = (request.input('q') || '').trim().toLowerCase()
    const trackId = request.input('trackId')
    const page = Math.max(1, Number(request.input('page', 1)) || 1)

    const approvedMemberships = await StudyTrackMember.query()
      .where('userId', user.id)
      .where('status', 'approved')
    const approvedTrackIds = approvedMemberships.map((m) => m.studyTrackId)

    const accessibleTracks = await StudyTrack.query()
      .where((query) => {
        query.where('userId', user.id).orWhere('isPublic', true)
        if (approvedTrackIds.length > 0) {
          query.orWhereIn('id', approvedTrackIds)
        }
      })
      .preload('user')
      .orderBy('title', 'asc')

    const accessibleTrackIds = accessibleTracks.map((t) => t.id)

    if (accessibleTrackIds.length === 0) {
      return view.render('pages/videos/index', {
        videos: [],
        paginator: null,
        tracks: [],
        searchTerm: q,
        selectedTrackId: trackId,
        totalCount: 0,
      })
    }

    const query = Lesson.query()
      .whereIn('studyTrackId', accessibleTrackIds)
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

    const paginator = await query.paginate(page, 12)
    paginator.baseUrl(request.url())
    const lessons = paginator.all()

    const lessonIds = lessons.map((l) => l.id)
    const progresses =
      lessonIds.length > 0
        ? await LessonProgress.query().where('userId', user.id).whereIn('lessonId', lessonIds)
        : []
    const completedSet = new Set(progresses.map((p) => p.lessonId))

    const formattedVideos = lessons.map((lesson) => ({
      id: lesson.id,
      publicId: lesson.publicId,
      title: lesson.title,
      youtubeUrl: lesson.youtubeUrl,
      youtubeVideoId: lesson.youtubeVideoId,
      studyTrackId: lesson.studyTrackId,
      trackPublicId: lesson.studyTrack?.publicId || '',
      trackTitle: lesson.studyTrack?.title || 'Trilha',
      trackIsPublic: lesson.studyTrack?.isPublic || false,
      authorName:
        lesson.studyTrack?.user?.fullName || lesson.studyTrack?.user?.email || 'Instrutor',
      isCompleted: completedSet.has(lesson.id),
      createdAt: lesson.createdAt,
    }))

    return view.render('pages/videos/index', {
      videos: formattedVideos,
      paginator,
      tracks: accessibleTracks,
      searchTerm: q,
      selectedTrackId: trackId,
      totalCount: paginator.total,
    })
  }

  /**
   * Detail a video (Detalhar Vídeos).
   */
  async show({ params, request, view, auth, response }: HttpContext) {
    const user = auth.user!
    const { uuid } = await request.validateUsing(uuidParamValidator, { data: params })

    const lesson = await Lesson.query()
      .where('publicId', uuid)
      .preload('studyTrack', (query) => {
        query.preload('user')
      })
      .firstOrFail()

    if (!lesson.studyTrack.isPublic && lesson.studyTrack.userId !== user.id && !user.isAdmin) {
      const member = await StudyTrackMember.query()
        .where('studyTrackId', lesson.studyTrackId)
        .where('userId', user.id)
        .where('status', 'approved')
        .first()

      if (!member) {
        return response.redirect().toRoute('tracks.show', { uuid: lesson.studyTrack.publicId })
      }
    }

    const [progress, siblingLessons] = await Promise.all([
      LessonProgress.query().where('userId', user.id).where('lessonId', lesson.id).first(),
      Lesson.query()
        .where('studyTrackId', lesson.studyTrackId)
        .orderBy('position', 'asc')
        .orderBy('id', 'asc'),
    ])

    return view.render('pages/videos/show', {
      lesson,
      track: lesson.studyTrack,
      isCompleted: Boolean(progress),
      siblingLessons,
    })
  }

  /**
   * Display the form to submit a new video to an existing study track.
   */
  async create({ auth, view }: HttpContext) {
    const user = auth.user!

    const tracks = await StudyTrack.query()
      .where((query) => {
        if (!user.isAdmin) {
          query.where('userId', user.id)
        }
      })
      .orderBy('title', 'asc')

    return view.render('pages/videos/create', { tracks })
  }

  /**
   * Process video submission (Enviar Vídeo).
   */
  async store({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const {
      studyTrackId: trackId,
      title,
      youtubeUrl,
    } = await request.validateUsing(catalogVideoValidator)

    const track = await StudyTrack.query()
      .where('id', trackId)
      .where((query) => {
        if (!user.isAdmin) {
          query.where('userId', user.id)
        }
      })
      .firstOrFail()

    const youtubeVideoId = extractYoutubeVideoId(youtubeUrl)!

    const lastLesson = await Lesson.query()
      .where('studyTrackId', track.id)
      .orderBy('position', 'desc')
      .first()

    const nextPosition = lastLesson ? lastLesson.position + 1 : 1

    const lesson = await Lesson.create({
      studyTrackId: track.id,
      title,
      youtubeUrl,
      youtubeVideoId,
      position: nextPosition,
    })

    session.flash('success', `Vídeo "${lesson.title}" adicionado à trilha "${track.title}"!`)
    return response.redirect().toRoute('videos.show', { uuid: lesson.publicId })
  }
}
