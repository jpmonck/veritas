import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The reset screens' rendered branches, without a browser.
 *
 * The forms read the auth context and the catalogue through
 * `useOptionalI18n`, so they render with English fallbacks outside the app
 * tree. That is exactly how a bare server render sees them.
 */
const state = vi.hoisted(() => ({
  user: null as null | { id: string; email: string },
  loading: false,
  requestPasswordReset: vi.fn(),
  updatePassword: vi.fn(),
}))

vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: state.user,
    loading: state.loading,
    requestPasswordReset: state.requestPasswordReset,
    updatePassword: state.updatePassword,
  }),
}))

import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

function resetHtml(): string {
  return renderToStaticMarkup(createElement(ResetPasswordForm))
}

describe('reset-password page, resolving the session', () => {
  it('says it is checking rather than flashing the form', () => {
    state.loading = true
    state.user = null
    expect(resetHtml()).toContain('Checking this reset link')
  })

  it('offers a new link when there is no session, instead of a form that will fail', () => {
    state.loading = false
    state.user = null
    const html = resetHtml()
    expect(html).toContain('This reset link cannot be used')
    expect(html).toContain('Request a new link')
    expect(html).toContain('href="/auth/forgot-password"')
    expect(html).not.toContain('type="password"')
  })
})

describe('reset-password page, with a recovery session', () => {
  beforeEach(() => {
    state.loading = false
    state.user = { id: 'u1', email: 'audit+signup1795316304@veritasapp.au' }
  })

  it('names the account the password belongs to', () => {
    const html = resetHtml()
    expect(html).toContain('audit+signup1795316304@veritasapp.au')
    expect(html).toContain('Choose a new password')
  })

  it('takes the password twice, with the sign-up rule as length attributes', () => {
    const html = resetHtml()
    expect((html.match(/type="password"/g) ?? []).length).toBe(2)
    expect(html).toMatch(/(minlength|minLength)="6"/i)
    expect(html).toMatch(/(maxlength|maxLength)="200"/i)
    expect(html).toContain('At least 6 characters.')
  })

  it('does not offer a "sent" success state before anything was submitted', () => {
    expect(resetHtml()).not.toContain('Password changed')
  })

  it('calls the same updateUser path the context exposes', () => {
    const source = readFileSync(
      join(process.cwd(), 'components/auth/reset-password-form.tsx'),
      'utf8',
    )
    expect(source).toContain('updatePassword(password)')
    // The client-side checks must run before the provider call, so a locally
    // invalid password is never sent.
    expect(source.indexOf('passwordProblem(password, confirmation)')).toBeLessThan(
      source.indexOf('updatePassword(password)'),
    )
  })
})

describe('forgot-password page', () => {
  it('asks for an address and offers the request', () => {
    const html = renderToStaticMarkup(createElement(ForgotPasswordForm))
    expect(html).toContain('Reset your password')
    expect(html).toContain('type="email"')
    expect(html).toContain('Request reset link')
  })

  it('says nothing about whether an account exists', () => {
    const html = renderToStaticMarkup(createElement(ForgotPasswordForm))
    expect(html).toContain('If an account exists')
    expect(html).not.toMatch(/we sent you/i)
    expect(html).not.toMatch(/no account|not registered/i)
  })
})
