/**
 * Email Service
 * Handles sending emails via Resend or Supabase
 */

import { createClient } from '@supabase/supabase-js'
import type { DevotionalScriptureSummary } from '@/lib/services/devotional-scripture'

interface EmailOptions {
  to: string
  subject: string
  html: string
  from?: string
}

export class EmailService {
  private supabaseUrl: string
  private supabaseKey: string
  private resendApiKey: string | null

  constructor() {
    this.supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    this.supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    this.resendApiKey = process.env.RESEND_API_KEY || null
  }

  /**
   * Send email using Resend (preferred) or Supabase
   */
  async sendEmail(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
    // Try Resend first (better deliverability)
    if (this.resendApiKey) {
      try {
        return await this.sendViaResend(options)
      } catch (error: any) {
        console.warn('Resend failed, trying Supabase:', error.message)
        // Fall through to Supabase
      }
    }

    // Fallback to Supabase email
    return await this.sendViaSupabase(options)
  }

  /**
   * Send via Resend API
   */
  private async sendViaResend(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
    if (!this.resendApiKey) {
      throw new Error('Resend API key not configured')
    }

    const fromEmail = options.from || process.env.RESEND_FROM_EMAIL || 'blessings@veritasapp.au'
    const fromName = process.env.RESEND_FROM_NAME || 'Veritas ex omnia'

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${fromName} <${fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(error.error || `Resend API error: ${response.status}`)
    }

    return { success: true }
  }

  /**
   * Send via Supabase Edge Function or SMTP
   * Note: Supabase doesn't have a direct email API, so this would need an Edge Function
   * For now, we'll use Resend as primary
   */
  private async sendViaSupabase(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
    // Supabase doesn't have a built-in email API
    // You'd need to create an Edge Function that uses nodemailer or similar
    // For now, return error suggesting Resend setup
    
    return {
      success: false,
      error: 'Email service not configured. Please set RESEND_API_KEY in environment variables.',
    }
  }

  /**
   * Send daily devotional email
   */
  async sendDevotionalEmail(
    to: string,
    devotional: {
      title: string
      passage: string
      content: string
      date: string
      /** Edition the provider actually served; omitted when nothing was fetched. */
      scripture?: DevotionalScriptureSummary | null
    }
  ): Promise<{ success: boolean; error?: string }> {
    const html = this.generateDevotionalEmailHTML(devotional)
    
    return await this.sendEmail({
      to,
      subject: `Daily Devotional - ${devotional.date}`,
      html,
    })
  }

  /**
   * Generate HTML email template for devotional
   */
  private generateDevotionalEmailHTML(devotional: {
    title: string
    passage: string
    content: string
    date: string
    scripture?: DevotionalScriptureSummary | null
  }): string {
    // The body's Scripture came from whatever edition the provider chain served.
    // Name it next to the passage heading so a WEB stand-in is never read as the
    // subscriber's chosen edition, and repeat the disclosure when they differ.
    const editionLabel = devotional.scripture?.label || ''
    const editionNotice = devotional.scripture?.notice || ''
    const scriptureMeta = editionLabel
      ? `<p style="margin: 10px 0 0 0; color: #666; font-size: 13px;">Scripture (${editionLabel})</p>` +
        (editionNotice
          ? `<p style="margin: 6px 0 0 0; color: #666; font-size: 12px;">${editionNotice}</p>`
          : '')
      : ''

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Daily Devotional - ${devotional.date}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #8B2635 0%, #6B1E28 100%); padding: 30px; text-align: center;">
              <h1 style="color: #D4AF37; margin: 0; font-size: 28px; font-weight: 300; font-family: 'Georgia', serif;">
                Veritas ex omnia
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">
                Daily Devotional
              </p>
            </td>
          </tr>
          
          <!-- Date -->
          <tr>
            <td style="padding: 20px 30px 10px; text-align: center; border-bottom: 1px solid #e5e5e5;">
              <p style="margin: 0; color: #666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">
                ${devotional.date}
              </p>
            </td>
          </tr>
          
          <!-- Passage -->
          <tr>
            <td style="padding: 30px; background-color: #fafafa; border-bottom: 1px solid #e5e5e5;">
              <h2 style="margin: 0 0 15px 0; color: #8B2635; font-size: 22px; font-weight: 600;">
                ${devotional.passage}
              </h2>
              ${scriptureMeta}
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px;">
              <div style="color: #333; font-size: 16px; line-height: 1.8;">
                ${devotional.content.replace(/\n/g, '<br>')}
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 20px 30px; background-color: #fafafa; border-top: 1px solid #e5e5e5; text-align: center;">
              <p style="margin: 0; color: #666; font-size: 12px;">
                You're receiving this because you subscribed to daily devotionals.
              </p>
              <p style="margin: 10px 0 0 0;">
                <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://your-domain.com'}/settings" style="color: #8B2635; text-decoration: none; font-size: 12px;">
                  Manage Preferences
                </a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim()
  }
}

