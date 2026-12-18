import type { CollectionBeforeChangeHook } from 'payload'
import { ValidationError } from 'payload'

/** Blocks publishing clinical content that the doctor has not approved. */
export const requireClinicalReview: CollectionBeforeChangeHook = ({ data, collection, req }) => {
  if (
    data?._status === 'published' &&
    data?.clinicalReview !== 'approved' &&
    !req.context?.skipClinicalReview
  ) {
    throw new ValidationError({
      collection: collection.slug,
      errors: [
        {
          path: 'clinicalReview',
          message:
            'Per pubblicare, il medico deve prima segnare il contenuto come "Approvato dal medico". Puoi salvarlo come bozza.',
        },
      ],
    })
  }
  return data
}
