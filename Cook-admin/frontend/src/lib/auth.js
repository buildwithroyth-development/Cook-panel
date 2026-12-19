/* Sign-in for the design stage: any email/password and any 6 digits work.
   Replace with the API's login when it exists. */
const KEY = 'cws_admin_signed_in'
export const signedIn = () => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } }
export const signIn = () => { try { sessionStorage.setItem(KEY, '1') } catch { /* private mode */ } }
export const signOut = () => { try { sessionStorage.removeItem(KEY) } catch { /* ignore */ } }
