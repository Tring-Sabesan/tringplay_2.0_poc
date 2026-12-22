import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { authService } from '../services/authService'

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})
type Values = z.infer<typeof schema>

export default function LoginPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const signIn = useAuthStore((s) => s.signIn)
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'admin@tringplay.com', password: 'admin123' },
  })
  if (user) return <Navigate to="/dashboard" replace />

  const onSubmit = async (v: Values) => {
    setError(null)
    try { await signIn(v.email, v.password); navigate('/dashboard') }
    catch (e) { setError(e instanceof Error ? e.message : 'Sign in failed') }
  }
  const forgot = async () => {
    const email = getValues('email')
    if (!z.string().email().safeParse(email).success) return setError('Enter your email first.')
    await authService.requestPasswordReset(email)
    setError(null); setNotice(`Reset link sent to ${email}.`)
  }

  return (
    <div className="flex min-h-screen flex-wrap gap-2 bg-bg p-2">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center gap-2.5 self-start"><img src="/tringplay-logo.svg" alt="TringPlay" className="h-8 w-auto" /><span className="text-lg font-medium tracking-[-0.01em] text-muted">Studio</span></div>
        <div className="flex flex-1 items-center justify-center py-16">
          <form onSubmit={handleSubmit(onSubmit)} className="flex w-full max-w-[360px] animate-fade-in flex-col gap-7">
            <div className="space-y-2.5"><h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.025em]">Sign in to Studio</h1><p className="text-[15px] leading-[22px] text-muted">Enter your administrator email and password to continue.</p></div>
            {error && <div role="alert" className="flex items-center gap-2 rounded-lg bg-danger-tint px-3 py-2.5 text-[13px] text-danger-fg"><AlertCircle className="size-4 shrink-0" />{error}</div>}
            {notice && <div className="flex items-center gap-2 rounded-lg bg-success-tint px-3 py-2.5 text-[13px] text-success"><CheckCircle2 className="size-4 shrink-0" />{notice}</div>}
            <div className="flex flex-col gap-5">
              <Field label="Email" error={errors.email?.message}>
                <Input type="email" autoComplete="email" className="h-10" aria-invalid={!!errors.email} {...register('email')} />
              </Field>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-[13px] font-medium"><label htmlFor="pw">Password</label><button type="button" onClick={forgot} className="font-normal text-brand hover:text-brand-hover">Forgot password?</button></div>
                <div className="relative">
                  <Input id="pw" type={show ? 'text' : 'password'} autoComplete="current-password" className="h-10 pr-10" aria-invalid={!!errors.password} {...register('password')} />
                  <button type="button" aria-label="Toggle password visibility" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-faint transition-colors hover:text-fg">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                </div>
                {errors.password && <span className="block text-xs text-danger-fg">{errors.password.message}</span>}
              </div>
            </div>
            <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="h-[42px] w-full text-sm">Sign in</Button>
            <p className="text-[13px] leading-5 text-faint">Need access? Ask your workspace admin to invite you.<br />Demo: admin@tringplay.com / admin123</p>
          </form>
        </div>
        <div className="text-xs text-faint">© 2026 TringPlay Studio</div>
      </div>
      <div className="hidden min-h-[560px] min-w-0 flex-[1_1_480px] flex-col justify-between rounded-[14px] bg-surface p-14 lg:flex">
        <div />
        <div className="flex max-w-[520px] flex-col gap-5">
          <h2 className="text-[44px] font-semibold leading-[1.08] tracking-[-0.035em]">One configuration.<br />Every screen your viewers watch on.</h2>
          <p className="text-base leading-[1.6] text-muted">Shape home, details and player pages, set the brand and providers once, then publish to web, mobile and TV.</p>
        </div>
        <div className="flex items-end gap-2.5" aria-hidden>
          <div className="h-[72px] w-[120px] rounded-lg bg-surface-3" /><div className="h-[72px] w-[120px] rounded-lg bg-brand-tint" /><div className="h-[72px] w-[120px] rounded-lg bg-surface-3" /><div className="h-[92px] w-[52px] rounded-lg bg-surface-2" />
        </div>
      </div>
    </div>
  )
}
