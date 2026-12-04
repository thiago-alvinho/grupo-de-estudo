import ProfileService from '#services/profile_service'
import { paginationQueryValidator, uuidParamValidator } from '#validators/params'
import { profileValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfilesController {
  /**
   * Redirects the authenticated user to their own public profile URL.
   */
  async me({ auth, response }: HttpContext) {
    const user = auth.user!
    return response.redirect().toRoute('profiles.show', { uuid: user.publicId })
  }

  /**
   * Displays a user's independent profile with avatar, status, and visible study tracks.
   */
  async show({ params, request, view, auth }: HttpContext) {
    const viewer = auth.user!
    const { uuid } = await uuidParamValidator.validate(params)
    const { page = 1 } = await paginationQueryValidator.validate(request.qs())

    const profileUser = await ProfileService.findByPublicIdOrFail(uuid)
    const isOwnProfile = profileUser.id === viewer.id

    const { tracks, paginator, totalTracks } = await ProfileService.getProfileTracks(
      profileUser,
      viewer,
      page,
      12
    )

    return view.render('pages/profiles/show', {
      profileUser,
      isOwnProfile,
      tracks,
      paginator,
      totalTracks,
    })
  }

  /**
   * Updates the authenticated user's profile (name, status, and/or avatar photo).
   */
  async update({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(profileValidator)

    const avatarFile = request.file('avatar', {
      size: '2mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    })

    if (avatarFile && !avatarFile.isValid) {
      session.flash(
        'error',
        'A foto de perfil deve ser uma imagem (JPG, PNG, WEBP ou GIF) de até 2MB.'
      )
      return response.redirect().back()
    }

    const bannerFile = request.file('banner', {
      size: '3mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    })

    if (bannerFile && !bannerFile.isValid) {
      session.flash(
        'error',
        'O banner deve ser uma imagem (JPG, PNG, WEBP ou GIF) de até 3MB.'
      )
      return response.redirect().back()
    }

    await ProfileService.updateProfile(user, payload, avatarFile, bannerFile)

    session.flash('success', 'Perfil atualizado com sucesso!')
    return response.redirect().toRoute('profiles.show', { uuid: user.publicId })
  }
}
