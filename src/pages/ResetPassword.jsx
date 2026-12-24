
import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { LockKeyhole, Eye, EyeOff, CheckCircle2 } from 'lucide-react'

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === 'localhost'
    ? 'http://localhost:4000/api'
    : '/api')

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token')
  const lang = params.get('lang') || 'en'

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(() => token ? '' : 'Reset link is missing. Request a new link from the sign-in page.')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!token) {
      setError('Reset link is missing or invalid.')
      return
    }

    if (password.length < 10) {
      setError('Password must contain at least 10 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.error || 'Unable to reset password.')
      }

      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#faf8f3] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#e9e1d5] bg-white p-8 shadow-sm sm:p-10">
        <Link to="/" className="mb-10 block text-center text-2xl font-serif tracking-widest text-[#29251f]">
          ROYAL <span className="text-[#a47b4d]">JEWELRY</span>
        </Link>

        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#f7f1e8] text-[#a47b4d]">
          {success ? <CheckCircle2 size={26} /> : <LockKeyhole size={26} />}
        </div>

        <h1 className="text-center text-2xl font-serif text-[#29251f]">
          {success ? 'Password updated' : 'Create a new password'}
        </h1>

        <p className="mb-8 mt-3 text-center text-sm leading-6 text-[#81786d]">
          {success
            ? 'Your password has been changed successfully.'
            : 'Choose a secure new password for your Royal Jewelry account.'}
        </p>

        {success ? (
          <button
            onClick={() => navigate('/login')}
            className="w-full rounded-full bg-[#a47b4d] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#89643e]"
          >
            Continue to login
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-[#51483e]">New password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={10}
                  maxLength={128}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#e5ddd1] px-4 py-3 pr-12 outline-none focus:border-[#a47b4d]"
                  placeholder="At least 10 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#81786d]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#51483e]">Confirm password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full rounded-xl border border-[#e5ddd1] px-4 py-3 outline-none focus:border-[#a47b4d]"
                placeholder="Repeat your password"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !token}
              className="w-full rounded-full bg-[#a47b4d] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#89643e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Reset password'}
            </button>
          </form>
        )}

        <div className="mt-7 text-center">
          <Link to="/login" className="text-sm text-[#a47b4d] hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </main>
  )
}
