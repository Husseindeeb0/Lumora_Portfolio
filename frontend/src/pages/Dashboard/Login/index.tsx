import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useGetMeQuery, useLoginMutation } from '../../../clients/authApi'
import { getErrorMessage } from '../../../store'
import type { LoginRequest } from '../../../types/authTypes'
import { validateLogin } from '../../../validators/authValidator'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'
import { motion } from 'motion/react'

export default function Login() {
  const navigate = useNavigate()
  const { data: currentAdmin } = useGetMeQuery()
  const [login, { isLoading }] = useLoginMutation()
  const [form, setForm] = useState<LoginRequest>({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState<FormErrors<LoginRequest>>({})
  const [serverError, setServerError] = useState('')

  // Already logged in: go straight to the dashboard.
  if (currentAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setServerError('')
    const formErrors = validateLogin(form)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }

    try {
      await login(form).unwrap()
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  const inputClass =
    'w-full rounded-full border border-[#f0d5d5] px-5 py-3 transition outline-none focus:border-[#e79b9b] focus:shadow-[0_0_0_0.2rem_rgba(231,155,155,0.25)]'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5eaea] p-4 font-login">
      <div className="flex w-full max-w-225 flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] md:flex-row">
        <div className="flex items-center justify-center bg-[#f1d0d0] p-10 md:w-1/2">
          <motion.img src="/images/lumora-logo-black.png" alt="Lumora" animate={{ rotate: [0, 2, 0] }} transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity }} className="w-[70%] max-w-75" />
        </div>

        <div className="flex flex-col justify-center p-8 md:w-1/2 md:p-12">
          <motion.h1 animate={{ rotate: [0, 2, 0] }} transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity }} className="mb-1 text-center font-script text-[2.8rem] text-[#de968d]">
            Welcome!
          </motion.h1>
          <p className="mb-6 text-center text-[#888]">Sign in to continue</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <input
                type="email"
                className={inputClass}
                placeholder="Email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
              {errors.email && <div className="form-error ml-4">{errors.email}</div>}
            </div>
            <div className="mb-4">
              <input
                type="password"
                className={inputClass}
                placeholder="Password"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />
              {errors.password && <div className="form-error ml-4">{errors.password}</div>}
            </div>
            <label className="mb-4 ml-2 flex cursor-pointer items-center gap-2 text-[#666]">
              <input
                type="checkbox"
                className="accent-[#de968d]"
                checked={form.remember ?? false}
                onChange={(event) => setForm({ ...form, remember: event.target.checked })}
              />
              Remember me
            </label>

            {serverError && <div className="mb-4 rounded-xl bg-[#fde8e8] px-4 py-2 text-center text-[#b02a37]">{serverError}</div>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full cursor-pointer rounded-full bg-[#de968d] py-3 font-semibold text-white transition hover:bg-[#f5a2a2] disabled:opacity-70"
            >
              {isLoading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
