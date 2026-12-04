import vine from '@vinejs/vine'

/**
 * Shared rules for email and password.
 */
const email = () => vine.string().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(32)

/**
 * Validator to use when performing self-signup
 */
export const signupValidator = vine.create({
  fullName: vine.string().nullable(),
  email: email().unique({ table: 'users', column: 'email' }),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

/**
 * Validator to use before validating user credentials
 * during login
 */
export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})

/**
 * Validator to use when updating the authenticated user's profile
 */
export const profileValidator = vine.create({
  fullName: vine.string().trim().minLength(2).maxLength(25).nullable().optional(),
  status: vine.string().trim().maxLength(140).nullable().optional(),
  removeAvatar: vine.boolean().optional(),
  bannerPreset: vine.enum(['default', 'indigo', 'emerald', 'ocean', 'sunset', 'graphite']).optional(),
  removeBanner: vine.boolean().optional(),
})
