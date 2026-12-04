import LessonNote from '#models/lesson_note'
import LessonProgress from '#models/lesson_progress'
import Notification from '#models/notification'
import StudyTrack from '#models/study_track'
import StudyTrackMember from '#models/study_track_member'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

export interface CreateTrackInput {
  title: string
  description?: string | null
  isPublic?: boolean
  accessPassword?: string | null
}

export interface UpdateTrackInput extends CreateTrackInput {
  removePassword?: boolean
}

/**
 * Encapsulates study track queries, pagination, progress computation,
 * and management business rules.
 */
class StudyTrackService {
  async listUserTracks(user: User, page = 1, perPage = 12) {
    const approvedMemberships = await StudyTrackMember.query()
      .where('userId', user.id)
      .where('status', 'approved')
    const approvedTrackIds = approvedMemberships.map((m) => m.studyTrackId)

    const paginator = await StudyTrack.query()
      .where((query) => {
        query.where('userId', user.id)
        if (approvedTrackIds.length > 0) {
          query.orWhereIn('id', approvedTrackIds)
        }
      })
      .preload('user')
      .preload('lessons', (query) => {
        query.orderBy('position', 'asc').orderBy('id', 'asc')
      })
      .orderBy('createdAt', 'desc')
      .paginate(page, perPage)

    const tracks = paginator.all()
    const allLessonIds = tracks.flatMap((track) => track.lessons.map((lesson) => lesson.id))
    const completedProgresses =
      allLessonIds.length > 0
        ? await LessonProgress.query().where('userId', user.id).whereIn('lessonId', allLessonIds)
        : []

    const completedSet = new Set(completedProgresses.map((p) => p.lessonId))

    const tracksWithStats = tracks.map((track) => {
      const totalLessons = track.lessons.length
      const completedLessons = track.lessons.filter((l) => completedSet.has(l.id)).length
      const progressPercent =
        totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0
      const canManage = track.userId === user.id || user.isAdmin

      return {
        id: track.id,
        publicId: track.publicId,
        userId: track.userId,
        title: track.title,
        description: track.description,
        isPublic: track.isPublic,
        canManage,
        isLocked: false,
        memberStatus: track.userId === user.id ? 'owner' : 'approved',
        hasPassword: Boolean(track.accessPassword),
        authorName: track.user ? track.user.fullName || track.user.email : null,
        createdAt: track.createdAt,
        coverVideoId: track.lessons[0]?.youtubeVideoId || null,
        totalLessons,
        completedLessons,
        progressPercent,
      }
    })

    const summary = {
      totalTracks: paginator.total,
      totalLessons: tracksWithStats.reduce((acc, t) => acc + t.totalLessons, 0),
      completedLessons: tracksWithStats.reduce((acc, t) => acc + t.completedLessons, 0),
    }

    return {
      tracks: tracksWithStats,
      paginator,
      summary,
    }
  }

  async exploreTracks(user: User, page = 1, perPage = 12) {
    const paginator = await StudyTrack.query()
      .preload('user')
      .preload('lessons', (query) => {
        query.orderBy('position', 'asc').orderBy('id', 'asc')
      })
      .orderBy('createdAt', 'desc')
      .paginate(page, perPage)

    const memberships = await StudyTrackMember.query().where('userId', user.id)
    const membershipMap = new Map(memberships.map((m) => [m.studyTrackId, m.status]))

    const tracks = paginator.all().map((track) => {
      const isOwner = track.userId === user.id
      const memberStatus = membershipMap.get(track.id) || null
      const hasJoined = isOwner || memberStatus === 'approved'
      const isLocked = !track.isPublic && !isOwner && memberStatus !== 'approved' && !user.isAdmin

      return {
        id: track.id,
        publicId: track.publicId,
        userId: track.userId,
        title: track.title,
        description: track.description,
        isPublic: track.isPublic,
        isOwner,
        hasJoined,
        isLocked,
        memberStatus,
        hasPassword: Boolean(track.accessPassword),
        authorName: track.user ? track.user.fullName || track.user.email : 'Comunidade',
        createdAt: track.createdAt,
        coverVideoId: track.lessons[0]?.youtubeVideoId || null,
        totalLessons: track.lessons.length,
      }
    })

    return { tracks, paginator }
  }

  async createTrack(user: User, input: CreateTrackInput) {
    const trackIsPublic = user.isAdmin ? Boolean(input.isPublic) : false
    const hashedPassword =
      !trackIsPublic && input.accessPassword ? await hash.make(input.accessPassword) : null

    const track = await StudyTrack.create({
      userId: user.id,
      title: input.title,
      description: input.description || null,
      isPublic: trackIsPublic,
      accessPassword: hashedPassword,
    })

    if (track.isPublic) {
      const otherUsers = await User.query().whereNot('id', user.id).select('id')
      if (otherUsers.length > 0) {
        await Notification.createMany(
          otherUsers.map((recipient) => ({
            userId: recipient.id,
            title: 'Nova trilha pública disponível!',
            message: `${user.fullName || user.email} publicou a trilha "${track.title}".`,
            link: `/tracks/${track.publicId}`,
            isRead: false,
          }))
        )
      }
    }

    return track
  }

  async getTrackShowContext(trackUuid: string, user: User, requestedLessonParam?: unknown) {
    const track = await StudyTrack.query()
      .where('publicId', trackUuid)
      .preload('user')
      .preload('lessons', (query) => {
        query.orderBy('position', 'asc').orderBy('id', 'asc')
      })
      .firstOrFail()

    const isOwner = track.userId === user.id
    const canManage = isOwner || user.isAdmin

    const membership = !isOwner
      ? await StudyTrackMember.query()
          .where('studyTrackId', track.id)
          .where('userId', user.id)
          .first()
      : null

    const isMember = membership?.status === 'approved'
    const hasAccess = track.isPublic || canManage || isMember

    if (!hasAccess) {
      return {
        needsUnlock: true as const,
        track,
        membership,
        hasPassword: Boolean(track.accessPassword),
        lessonsCount: track.lessons.length,
      }
    }

    const lessonIds = track.lessons.map((l) => l.id)
    const progresses =
      lessonIds.length > 0
        ? await LessonProgress.query().where('userId', user.id).whereIn('lessonId', lessonIds)
        : []

    const completedSet = new Set(progresses.map((p) => p.lessonId))

    const lessons = track.lessons.map((lesson, index) => ({
      id: lesson.id,
      publicId: lesson.publicId,
      number: index + 1,
      title: lesson.title,
      youtubeUrl: lesson.youtubeUrl,
      youtubeVideoId: lesson.youtubeVideoId,
      position: lesson.position,
      isCompleted: completedSet.has(lesson.id),
    }))

    const requestedLessonStr = String(requestedLessonParam || '').trim()
    const requestedLessonId = Number(requestedLessonStr)
    const activeLesson =
      lessons.find((l) => l.publicId === requestedLessonStr || l.id === requestedLessonId) ||
      lessons.find((l) => !l.isCompleted) ||
      lessons[0] ||
      null

    const totalLessons = lessons.length
    const completedLessons = lessons.filter((l) => l.isCompleted).length
    const progressPercent =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

    let activeNote = ''
    if (activeLesson) {
      const noteRecord = await LessonNote.query()
        .where('userId', user.id)
        .where('lessonId', activeLesson.id)
        .first()
      activeNote = noteRecord?.content || ''
    }

    let pendingMembers: StudyTrackMember[] = []
    let approvedMembers: StudyTrackMember[] = []

    if (canManage && !track.isPublic) {
      const allMembers = await StudyTrackMember.query()
        .where('studyTrackId', track.id)
        .preload('user')
        .orderBy('createdAt', 'desc')

      pendingMembers = allMembers.filter((m) => m.status === 'pending')
      approvedMembers = allMembers.filter((m) => m.status === 'approved')
    }

    let transferCandidates: User[] = []
    if (canManage) {
      if (user.isAdmin) {
        const candidateQuery = User.query().whereNot('id', track.userId)
        if (track.isPublic) {
          candidateQuery.where('role', 'admin')
        }
        transferCandidates = await candidateQuery.orderBy('fullName', 'asc').orderBy('email', 'asc')
      } else {
        transferCandidates = approvedMembers
          .map((m) => m.user)
          .filter((u) => Boolean(u && u.id !== track.userId))
      }
    }

    return {
      needsUnlock: false as const,
      track,
      isOwner,
      isMember,
      canManage,
      lessons,
      activeLesson,
      activeNote,
      totalLessons,
      completedLessons,
      progressPercent,
      pendingMembers,
      approvedMembers,
      transferCandidates,
    }
  }

  async getTrackForEdit(trackUuid: string, user: User) {
    const track = await StudyTrack.query()
      .where('publicId', trackUuid)
      .where((query) => {
        if (!user.isAdmin) {
          query.where('userId', user.id)
        }
      })
      .preload('user')
      .firstOrFail()

    let transferCandidates: User[] = []
    if (user.isAdmin) {
      const candidateQuery = User.query().whereNot('id', track.userId)
      if (track.isPublic) {
        candidateQuery.where('role', 'admin')
      }
      transferCandidates = await candidateQuery.orderBy('fullName', 'asc').orderBy('email', 'asc')
    } else {
      const approvedMembers = await StudyTrackMember.query()
        .where('studyTrackId', track.id)
        .where('status', 'approved')
        .preload('user')
        .orderBy('createdAt', 'desc')

      transferCandidates = approvedMembers
        .map((m) => m.user)
        .filter((u) => Boolean(u && u.id !== track.userId))
    }

    return {
      track,
      isOwner: track.userId === user.id,
      transferCandidates,
    }
  }

  async updateTrack(trackUuid: string, user: User, input: UpdateTrackInput) {
    const track = await StudyTrack.query()
      .where('publicId', trackUuid)
      .where((query) => {
        if (!user.isAdmin) {
          query.where('userId', user.id)
        }
      })
      .firstOrFail()

    track.title = input.title
    track.description = input.description || null
    if (user.isAdmin && input.isPublic !== undefined) {
      track.isPublic = Boolean(input.isPublic)
    }

    if (track.isPublic || input.removePassword) {
      track.accessPassword = null
    } else if (input.accessPassword) {
      track.accessPassword = await hash.make(input.accessPassword)
    }

    await track.save()
    return track
  }

  async deleteTrack(trackUuid: string, user: User) {
    const track = await StudyTrack.query()
      .where('publicId', trackUuid)
      .where((query) => {
        if (!user.isAdmin) {
          query.where('userId', user.id)
        }
      })
      .firstOrFail()

    await track.delete()
  }
}

export default new StudyTrackService()
