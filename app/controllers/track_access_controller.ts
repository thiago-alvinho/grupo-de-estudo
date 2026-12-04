import trackAccessService, { type ServiceResult } from '#services/track_access_service'
import { trackMemberParamsValidator, uuidParamValidator } from '#validators/params'
import { transferOwnershipValidator, unlockTrackValidator } from '#validators/study_track'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * TrackAccessController handles HTTP requests for track access management,
 * delegating domain rules and notifications to TrackAccessService.
 */
export default class TrackAccessController {
  private handleResult({ response, session }: HttpContext, result: ServiceResult) {
    if (result.flashType && result.message) {
      session.flash(result.flashType, result.message)
    }

    if (result.redirectTo === 'back') {
      return response.redirect().back()
    }

    if (result.redirectTo === 'index') {
      return response.redirect().toRoute('tracks.index')
    }

    return response.redirect().toRoute('tracks.show', { uuid: result.trackPublicId! })
  }

  async joinPublic(ctx: HttpContext) {
    const { uuid } = await ctx.request.validateUsing(uuidParamValidator, { data: ctx.params })
    const result = await trackAccessService.joinPublic(uuid, ctx.auth.user!)
    return this.handleResult(ctx, result)
  }

  async unlockWithPassword(ctx: HttpContext) {
    const { uuid } = await ctx.request.validateUsing(uuidParamValidator, { data: ctx.params })
    const { password } = await ctx.request.validateUsing(unlockTrackValidator)
    const result = await trackAccessService.unlockWithPassword(uuid, ctx.auth.user!, password)
    return this.handleResult(ctx, result)
  }

  async requestAccess(ctx: HttpContext) {
    const { uuid } = await ctx.request.validateUsing(uuidParamValidator, { data: ctx.params })
    const result = await trackAccessService.requestAccess(uuid, ctx.auth.user!)
    return this.handleResult(ctx, result)
  }

  async approve(ctx: HttpContext) {
    const { uuid, memberId } = await ctx.request.validateUsing(trackMemberParamsValidator, {
      data: ctx.params,
    })
    const result = await trackAccessService.approveRequest(uuid, memberId, ctx.auth.user!)
    return this.handleResult(ctx, result)
  }

  async reject(ctx: HttpContext) {
    const { uuid, memberId } = await ctx.request.validateUsing(trackMemberParamsValidator, {
      data: ctx.params,
    })
    const result = await trackAccessService.rejectRequest(uuid, memberId, ctx.auth.user!)
    return this.handleResult(ctx, result)
  }

  async removeMember(ctx: HttpContext) {
    const { uuid, memberId } = await ctx.request.validateUsing(trackMemberParamsValidator, {
      data: ctx.params,
    })
    const result = await trackAccessService.removeMember(uuid, memberId, ctx.auth.user!)
    return this.handleResult(ctx, result)
  }

  async leave(ctx: HttpContext) {
    const { uuid } = await ctx.request.validateUsing(uuidParamValidator, { data: ctx.params })
    const result = await trackAccessService.leaveTrack(uuid, ctx.auth.user!)
    return this.handleResult(ctx, result)
  }

  async transferOwnership(ctx: HttpContext) {
    const { uuid } = await ctx.request.validateUsing(uuidParamValidator, { data: ctx.params })
    const payload = await ctx.request.validateUsing(transferOwnershipValidator)
    const result = await trackAccessService.transferOwnership(uuid, ctx.auth.user!, payload)
    return this.handleResult(ctx, result)
  }
}
