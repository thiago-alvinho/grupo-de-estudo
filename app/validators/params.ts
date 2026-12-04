import vine from '@vinejs/vine'

const positiveId = () => vine.number().positive().withoutDecimals()
const uuidRule = () => vine.string().uuid()

/**
 * Validator for routes with a numeric `:id` parameter (e.g. notifications).
 */
export const idParamValidator = vine.create({
  id: positiveId(),
})

/**
 * Validator for routes with a `:uuid` public identifier parameter.
 */
export const uuidParamValidator = vine.create({
  uuid: uuidRule(),
})

/**
 * Validator for routes with a `:trackUuid` public identifier parameter.
 */
export const trackUuidParamValidator = vine.create({
  trackUuid: uuidRule(),
})

/**
 * Validator for routes with `:trackUuid` and `:uuid` public identifier parameters.
 */
export const trackLessonUuidParamsValidator = vine.create({
  trackUuid: uuidRule(),
  uuid: uuidRule(),
})

/**
 * Validator for routes with `:uuid` (track) and `:memberId` parameters.
 */
export const trackMemberParamsValidator = vine.create({
  uuid: uuidRule(),
  memberId: positiveId(),
})

/**
 * Validator for paginated query strings (`?page=1`).
 */
export const paginationQueryValidator = vine.create({
  page: positiveId().optional(),
})
