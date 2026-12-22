import { createContext, useContext, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
const ToastContext = createContext(() => {})
export function ToastProvider({ children }) {
  const [message, setMessage] = useState('')
  const notify = text => { setMessage(text); window.clearTimeout(window.__royalToast); window.__royalToast = window.setTimeout(() => setMessage(''), 2400) }
  return <ToastContext.Provider value={notify}>{children}{message && <div className="toast"><CheckCircle2 size={17}/>{message}<button onClick={() => setMessage('')}><X size={14}/></button></div>}</ToastContext.Provider>
}
export const useToast = () => useContext(ToastContext)