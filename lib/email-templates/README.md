# Veritas Email Templates

Beautiful, branded email templates for Supabase authentication flows.

## Templates Included

1. **Magic Link** (`magic-link.html`) - Sign-in via magic link
2. **Password Reset** (`password-reset.html`) - Password reset confirmation
3. **Email Change** (`email-change.html`) - Email address change confirmation
4. **Welcome** (`welcome.html`) - Welcome email for new users
5. **Email Confirmation** (`email-confirmation.html`) - Email verification after sign-up

## Brand Colors

- **Primary (Burgundy)**: `#8B2635`
- **Secondary (Gold)**: `#D4AF37`
- **Gradients**: `linear-gradient(135deg, #8B2635 0%, #6B1E28 100%)`

## Supabase Configuration

To use these templates in Supabase:

### 1. Access Supabase Dashboard
- Go to your Supabase project
- Navigate to **Authentication** → **Email Templates**

### 2. Customize Each Template

Replace the default templates with the content from these HTML files. Each template uses Supabase's template variables:

- `{{ .ConfirmationURL }}` - The confirmation/reset link
- `{{ .SiteURL }}` - Your site URL
- `{{ .NewEmail }}` - New email address (for email change)

### 3. Template Types in Supabase

- **Magic Link**: "Magic Link" template
- **Reset Password**: "Change Email" → "Confirm Change" template
- **Email Change**: "Change Email" → "Confirm Change" template  
- **Welcome**: Custom template (can be sent via Edge Function)
- **Email Confirmation**: "Confirm signup" template

### 4. Dynamic Year (Automatic Update)

The templates use `{{ now.Year | default "2025" }}` for the copyright year. However, **Supabase email templates don't support dynamic dates**.

**Smart Solution**: Use a deployment script or build step to replace the placeholder:

```bash
# Replace year placeholder with current year
sed -i '' "s/{{ now.Year | default \"2025\" }}/$(date +%Y)/g" lib/email-templates/*.html
```

Or manually update the year when copying to Supabase, or create a simple script to do it automatically.

### 5. Upload Templates

1. Run the year replacement script (if using automated approach)
2. Copy the HTML content from each template file
3. Paste into Supabase email template editor
4. Test by triggering the respective auth flow
5. Preview in different email clients to ensure compatibility

## Email Client Compatibility

These templates use:
- Table-based layouts for maximum compatibility
- Inline styles (required for email)
- Standard web fonts with fallbacks
- Responsive design for mobile
- Properly structured HTML for accessibility

## Testing

Test emails using:
- Supabase's "Send Test Email" feature
- Email testing services (Litmus, Email on Acid)
- Real email clients (Gmail, Outlook, Apple Mail)

## Customization

To customize:
1. Update brand colors in the `style` attributes
2. Modify text content to match your tone
3. Adjust spacing and padding as needed
4. Replace placeholder text with your content

## Notes

- All styles are inline (required for email)
- Images should be hosted externally (use Supabase Storage or CDN)
- Links should use full URLs (not relative paths)
- Test thoroughly before deploying to production

