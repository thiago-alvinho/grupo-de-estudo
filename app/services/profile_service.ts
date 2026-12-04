import LessonProgress from '#models/lesson_progress'
import StudyTrack from '#models/study_track'
import StudyTrackMember from '#models/study_track_member'
import User from '#models/user'
import app from '@adonisjs/core/services/app'
import { type MultipartFile } from '@adonisjs/core/bodyparser'
import { unlink } from 'node:fs/promises'
import path from 'node:path'

export interface UpdateProfileInput {
  fullName?: string | null
  status?: string | null
  removeAvatar?: boolean
  bannerPreset?: 'default' | 'indigo' | 'emerald' | 'ocean' | 'sunset' | 'graphite'
  removeBanner?: boolean
}

const AVATAR_UPLOAD_SUBDIR = 'uploads/avatars'
const BANNER_UPLOAD_SUBDIR = 'uploads/banners'

/**
 * Encapsulates user profile lookup, track visibility on profiles,
 * and avatar/status updates.
 */
class ProfileService {
  async findByPublicIdOrFail(publicId: string): Promise<User> {
    return User.query().where('publicId', publicId).firstOrFail()
  }

  async getProfileTracks(profileUser: User, viewer: User, page = 1, perPage = 12) {
    const isOwnerOrAdmin = profileUser.id === viewer.id || viewer.isAdmin

    let approvedTrackIds: number[] = []
    if (!isOwnerOrAdmin) {
      const approvedMemberships = await StudyTrackMember.query()
        .where('userId', viewer.id)
        .where('status', 'approved')
      approvedTrackIds = approvedMemberships.map((m) => m.studyTrackId)
    }

    const baseQuery = StudyTrack.query().where('userId', profileUser.id)

    if (!isOwnerOrAdmin) {
      baseQuery.where((query) => {
        query.where('isPublic', true)
        if (approvedTrackIds.length > 0) {
          query.orWhereIn('id', approvedTrackIds)
        }
      })
    }

    const paginator = await baseQuery
      .preload('lessons', (query) => {
        query.orderBy('position', 'asc').orderBy('id', 'asc')
      })
      .orderBy('createdAt', 'desc')
      .paginate(page, perPage)

    const tracks = paginator.all()
    const allLessonIds = tracks.flatMap((track) => track.lessons.map((lesson) => lesson.id))
    const completedProgresses =
      allLessonIds.length > 0
        ? await LessonProgress.query().where('userId', viewer.id).whereIn('lessonId', allLessonIds)
        : []
    const completedSet = new Set(completedProgresses.map((p) => p.lessonId))

    const tracksWithStats = tracks.map((track) => {
      const totalLessons = track.lessons.length
      const completedLessons = track.lessons.filter((l) => completedSet.has(l.id)).length
      const progressPercent =
        totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

      return {
        id: track.id,
        publicId: track.publicId,
        userId: track.userId,
        title: track.title,
        description: track.description,
        isPublic: track.isPublic,
        canManage: track.userId === viewer.id || viewer.isAdmin,
        isLocked: false,
        memberStatus: track.userId === viewer.id ? 'owner' : 'approved',
        hasPassword: Boolean(track.accessPassword),
        authorName: profileUser.fullName || 'Usuário',
        createdAt: track.createdAt,
        coverVideoId: track.lessons[0]?.youtubeVideoId || null,
        totalLessons,
        completedLessons,
        progressPercent,
      }
    })

    return {
      tracks: tracksWithStats,
      paginator,
      totalTracks: paginator.total,
    }
  }

  async updateProfile(
    user: User,
    input: UpdateProfileInput,
    avatarFile?: MultipartFile | null,
    bannerFile?: MultipartFile | null
  ): Promise<User> {
    if (input.fullName !== undefined) {
      user.fullName = input.fullName
    }
    if (input.status !== undefined) {
      user.status = input.status
    }

    if (avatarFile) {
      const ext = avatarFile.extname?.toLowerCase() || 'png'
      const fileName = `${user.publicId}-${Date.now()}.${ext}`
      await avatarFile.move(app.publicPath(AVATAR_UPLOAD_SUBDIR), {
        name: fileName,
        overwrite: true,
      })

      await this.deleteLocalUploadIfExists(user.avatarUrl, AVATAR_UPLOAD_SUBDIR)
      user.avatarUrl = `/${AVATAR_UPLOAD_SUBDIR}/${fileName}`
    } else if (input.removeAvatar) {
      await this.deleteLocalUploadIfExists(user.avatarUrl, AVATAR_UPLOAD_SUBDIR)
      user.avatarUrl = null
    }

    if (bannerFile) {
      const ext = bannerFile.extname?.toLowerCase() || 'png'
      const fileName = `${user.publicId}-${Date.now()}.${ext}`
      await bannerFile.move(app.publicPath(BANNER_UPLOAD_SUBDIR), {
        name: fileName,
        overwrite: true,
      })

      await this.deleteLocalUploadIfExists(user.bannerUrl, BANNER_UPLOAD_SUBDIR)
      user.bannerUrl = `/${BANNER_UPLOAD_SUBDIR}/${fileName}`
    } else if (input.removeBanner || input.bannerPreset === 'default') {
      await this.deleteLocalUploadIfExists(user.bannerUrl, BANNER_UPLOAD_SUBDIR)
      user.bannerUrl = null
    } else if (input.bannerPreset) {
      await this.deleteLocalUploadIfExists(user.bannerUrl, BANNER_UPLOAD_SUBDIR)
      user.bannerUrl = `preset:${input.bannerPreset}`
    }

    await user.save()
    return user
  }

  private async deleteLocalUploadIfExists(
    uploadUrl: string | null | undefined,
    subdir: string
  ) {
    if (!uploadUrl || !uploadUrl.startsWith(`/${subdir}/`)) {
      return
    }
    const relativePath = uploadUrl.replace(/^\/+/, '')
    const fullPath = path.resolve(app.publicPath(), relativePath)
    const uploadRoot = path.resolve(app.publicPath(subdir))
    if (!fullPath.startsWith(uploadRoot)) {
      return
    }
    try {
      await unlink(fullPath)
    } catch {
      // File may already be missing on disk
    }
  }
}

export default new ProfileService()
