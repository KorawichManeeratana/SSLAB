import 'server-only'


export async function getCurrentUserId(): Promise<number> {
  const id = await sessionId()
  if (!id) throw new Error('Authentication required')
  return id
}
export async function sessionId(_request?: Request): Promise<number | null> {
  if (
    process.env.NODE_ENV === 'development' &&
    process.env.SSLAB_LOCAL_USER_ID
  ) {
    const id = Number(process.env.SSLAB_LOCAL_USER_ID)
    return Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null
  }
  return null
}