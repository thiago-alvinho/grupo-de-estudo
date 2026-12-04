import StudyTrack from '#models/study_track'
import StudyTrackMember from '#models/study_track_member'
import User from '#models/user'
import notificationDispatcher from '#services/notification_dispatcher_service'
import hash from '@adonisjs/core/services/hash'

export interface TransferOwnershipInput {
  newOwnerId?: number | null
  newOwnerEmail?: string | null
  leaveAfterTransfer?: boolean
}

export interface ServiceResult {
  ok: boolean
  flashType?: 'success' | 'error'
  message?: string
  redirectTo?: 'show' | 'index' | 'back'
  trackPublicId?: string
}

/**
 * Handles domain logic for public track joining, password unlocking,
 * access requests, member moderation, leaving, and ownership transfer.
 */
class TrackAccessService {
  async findTrackByPublicId(uuid: string, ownerFilterUser?: User) {
    return StudyTrack.query()
      .where('publicId', uuid)
      .where((q) => {
        if (ownerFilterUser && !ownerFilterUser.isAdmin) {
          q.where('userId', ownerFilterUser.id)
        }
      })
      .firstOrFail()
  }

  async joinPublic(trackUuid: string, user: User): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid)

    if (!track.isPublic) {
      return { ok: false, redirectTo: 'show', trackPublicId: track.publicId }
    }

    if (track.userId !== user.id) {
      await StudyTrackMember.updateOrCreate(
        { studyTrackId: track.id, userId: user.id },
        { status: 'approved' }
      )
      return {
        ok: true,
        flashType: 'success',
        message: `Você entrou na trilha "${track.title}"! Ela foi adicionada em Minhas Trilhas.`,
        redirectTo: 'show',
        trackPublicId: track.publicId,
      }
    }

    return { ok: true, redirectTo: 'show', trackPublicId: track.publicId }
  }

  async unlockWithPassword(
    trackUuid: string,
    user: User,
    password: string
  ): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid)

    if (!track.accessPassword) {
      return {
        ok: false,
        flashType: 'error',
        message: 'Esta trilha privada não possui senha configurada. Solicite acesso ao dono.',
        redirectTo: 'show',
        trackPublicId: track.publicId,
      }
    }

    const isValid = await hash.verify(track.accessPassword, password)
    if (!isValid) {
      return {
        ok: false,
        flashType: 'error',
        message: 'Senha incorreta. Tente novamente ou solicite acesso ao dono.',
        redirectTo: 'show',
        trackPublicId: track.publicId,
      }
    }

    await StudyTrackMember.updateOrCreate(
      { studyTrackId: track.id, userId: user.id },
      { status: 'approved' }
    )

    return {
      ok: true,
      flashType: 'success',
      message: `Acesso liberado! Bem-vindo à trilha "${track.title}".`,
      redirectTo: 'show',
      trackPublicId: track.publicId,
    }
  }

  async requestAccess(trackUuid: string, user: User): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid)

    if (track.userId === user.id || track.isPublic) {
      return { ok: false, redirectTo: 'show', trackPublicId: track.publicId }
    }

    const existing = await StudyTrackMember.query()
      .where('studyTrackId', track.id)
      .where('userId', user.id)
      .first()

    if (existing?.status === 'approved') {
      return { ok: true, redirectTo: 'show', trackPublicId: track.publicId }
    }

    if (existing?.status === 'pending') {
      return {
        ok: true,
        flashType: 'success',
        message: 'Sua solicitação já foi enviada e aguarda aprovação do autor.',
        redirectTo: 'show',
        trackPublicId: track.publicId,
      }
    }

    await StudyTrackMember.updateOrCreate(
      { studyTrackId: track.id, userId: user.id },
      { status: 'pending' }
    )

    const requesterName = user.fullName || user.email
    await notificationDispatcher.notifyUser({
      userId: track.userId,
      title: 'Nova solicitação de acesso',
      message: `${requesterName} pediu para entrar na trilha "${track.title}".`,
      link: `/tracks/${track.publicId}#access-requests`,
      realtime: {
        type: 'access_request',
        trackId: track.id,
      },
    })

    return {
      ok: true,
      flashType: 'success',
      message:
        'Solicitação enviada! O autor da trilha foi notificado e você será avisado quando aprovado.',
      redirectTo: 'show',
      trackPublicId: track.publicId,
    }
  }

  async approveRequest(trackUuid: string, memberId: number, actor: User): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid, actor)
    const member = await StudyTrackMember.query()
      .where('id', memberId)
      .where('studyTrackId', track.id)
      .preload('user')
      .firstOrFail()

    member.status = 'approved'
    await member.save()

    await notificationDispatcher.notifyUser({
      userId: member.userId,
      title: 'Acesso aprovado!',
      message: `Sua solicitação para a trilha privada "${track.title}" foi aprovada.`,
      link: `/tracks/${track.publicId}`,
      realtime: {
        type: 'access_response',
        trackId: track.id,
      },
    })

    return {
      ok: true,
      flashType: 'success',
      message: `Acesso aprovado para ${member.user.fullName || member.user.email}.`,
      redirectTo: 'show',
      trackPublicId: track.publicId,
    }
  }

  async rejectRequest(trackUuid: string, memberId: number, actor: User): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid, actor)
    const member = await StudyTrackMember.query()
      .where('id', memberId)
      .where('studyTrackId', track.id)
      .preload('user')
      .firstOrFail()

    member.status = 'rejected'
    await member.save()

    await notificationDispatcher.notifyUser({
      userId: member.userId,
      title: 'Solicitação de acesso recusada',
      message: `Sua solicitação para a trilha "${track.title}" não foi aprovada pelo autor.`,
      link: '/tracks',
      realtime: {
        type: 'access_response',
        trackId: track.id,
      },
    })

    return {
      ok: true,
      flashType: 'success',
      message: `Solicitação de ${member.user.fullName || member.user.email} recusada.`,
      redirectTo: 'show',
      trackPublicId: track.publicId,
    }
  }

  async removeMember(trackUuid: string, memberId: number, actor: User): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid, actor)
    const member = await StudyTrackMember.query()
      .where('id', memberId)
      .where('studyTrackId', track.id)
      .firstOrFail()

    await member.delete()

    return {
      ok: true,
      flashType: 'success',
      message: 'Membro removido da trilha privada.',
      redirectTo: 'show',
      trackPublicId: track.publicId,
    }
  }

  async leaveTrack(trackUuid: string, user: User): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid)

    if (track.userId === user.id) {
      return {
        ok: false,
        flashType: 'error',
        message:
          'Você é o dono desta trilha. Para sair, transfira a posse para outro usuário ou exclua a trilha.',
        redirectTo: 'show',
        trackPublicId: track.publicId,
      }
    }

    await StudyTrackMember.query().where('studyTrackId', track.id).where('userId', user.id).delete()

    return {
      ok: true,
      flashType: 'success',
      message: `Você saiu da trilha "${track.title}".`,
      redirectTo: 'index',
    }
  }

  async transferOwnership(
    trackUuid: string,
    actor: User,
    input: TransferOwnershipInput
  ): Promise<ServiceResult> {
    const track = await this.findTrackByPublicId(trackUuid)

    if (track.userId !== actor.id && !actor.isAdmin) {
      return {
        ok: false,
        flashType: 'error',
        message: 'Apenas o dono da trilha pode transferir a posse.',
        redirectTo: 'show',
        trackPublicId: track.publicId,
      }
    }

    const newOwnerEmail = input.newOwnerEmail ? input.newOwnerEmail.trim().toLowerCase() : ''
    let newOwner: User | null = null

    if (newOwnerEmail) {
      newOwner = await User.query().whereRaw('LOWER(email) = ?', [newOwnerEmail]).first()
    } else if (input.newOwnerId) {
      if (!actor.isAdmin) {
        const isApprovedMember = await StudyTrackMember.query()
          .where('studyTrackId', track.id)
          .where('userId', input.newOwnerId)
          .where('status', 'approved')
          .first()

        if (!isApprovedMember) {
          return {
            ok: false,
            flashType: 'error',
            message:
              'Você só pode selecionar membros aprovados da trilha ou informar o e-mail exato do destinatário.',
            redirectTo: 'back',
          }
        }
      }
      newOwner = await User.find(input.newOwnerId)
    }

    if (!newOwner || newOwner.id === track.userId) {
      return {
        ok: false,
        flashType: 'error',
        message:
          'Informe um membro aprovado ou o e-mail válido de outro usuário cadastrado para receber a posse.',
        redirectTo: 'back',
      }
    }

    if (track.isPublic && !newOwner.isAdmin) {
      return {
        ok: false,
        flashType: 'error',
        message: 'Trilhas públicas oficiais só podem ser transferidas para outro administrador.',
        redirectTo: 'back',
      }
    }

    const previousOwnerId = track.userId
    track.userId = newOwner.id
    await track.save()

    await StudyTrackMember.query()
      .where('studyTrackId', track.id)
      .where('userId', newOwner.id)
      .delete()

    const leaveAfterTransfer = Boolean(input.leaveAfterTransfer)
    if (previousOwnerId !== newOwner.id) {
      if (leaveAfterTransfer) {
        await StudyTrackMember.query()
          .where('studyTrackId', track.id)
          .where('userId', previousOwnerId)
          .delete()
      } else {
        await StudyTrackMember.updateOrCreate(
          { studyTrackId: track.id, userId: previousOwnerId },
          { status: 'approved' }
        )
      }
    }

    const actorName = actor.fullName || actor.email
    await notificationDispatcher.notifyUser({
      userId: newOwner.id,
      title: 'Você agora é o dono de uma trilha!',
      message: `${actorName} transferiu a posse da trilha "${track.title}" para você.`,
      link: `/tracks/${track.publicId}`,
      realtime: {
        type: 'access_response',
        trackId: track.id,
      },
    })

    const newOwnerLabel = newOwner.fullName || newOwner.email

    if (leaveAfterTransfer && previousOwnerId === actor.id) {
      return {
        ok: true,
        flashType: 'success',
        message: `Posse da trilha "${track.title}" transferida para ${newOwnerLabel} e você saiu da trilha.`,
        redirectTo: 'index',
      }
    }

    return {
      ok: true,
      flashType: 'success',
      message: `Posse da trilha "${track.title}" transferida para ${newOwnerLabel}.`,
      redirectTo: 'show',
      trackPublicId: track.publicId,
    }
  }
}

export default new TrackAccessService()
