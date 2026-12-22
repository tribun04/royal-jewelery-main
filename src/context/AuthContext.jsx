import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, TOKEN_KEYS } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEYS.customer)) { setReady(true); return }
    api('/auth/me')
      .then(({ customer }) => setCustomer(customer))
      .catch(() => localStorage.removeItem(TOKEN_KEYS.customer))
      .finally(() => setReady(true))
  }, [])

  const finish = ({ customer, token }) => {
    localStorage.setItem(TOKEN_KEYS.customer, token)
    setCustomer(customer)
    return customer
  }
  const login = useCallback(async (email, password) => finish(await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })), [])
  const register = useCallback(async data => finish(await api('/auth/register', { method: 'POST', body: JSON.stringify(data) })), [])
  const socialLogin = useCallback(async (provider, idToken, nonce, name) => finish(await api('/auth/social', { method: 'POST', body: JSON.stringify({ provider, idToken, nonce, ...(name ? { name } : {}) }) })), [])
  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEYS.customer); setCustomer(null) }, [])

  const value = useMemo(() => ({ customer, ready, login, register, socialLogin, logout }), [customer, ready, login, register, socialLogin, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
