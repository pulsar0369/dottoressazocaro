import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor'

type MaybeUser = PayloadRequest['user']

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean => {
  if (!user || user.collection !== 'users') return false
  const userRoles = ((user as { roles?: Role[] }).roles ?? []) as Role[]
  return roles.some((r) => userRoles.includes(r))
}

/** Only administrators. */
export const isAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin')

export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')

/** Administrators and content editors. */
export const isStaff: Access = ({ req: { user } }) => hasRole(user, 'admin', 'editor')

/** Admins can access any user; others only themselves. */
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin')) return true
  if (!user) return false
  return { id: { equals: user.id } }
}

/**
 * Public visitors only see published documents.
 * Logged-in staff see drafts too (needed for the admin and for previews).
 */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin', 'editor')) return true
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true
