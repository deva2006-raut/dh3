import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

export interface NotificationResult {
  status: 'sent' | 'failed' | 'skipped_duplicate';
  providerMessageId?: string;
  errorMessage?: string;
}

/**
 * Sends a privacy-preserving owner notification via Resend.
 * Never includes the visitor's personal written message or detailed answers.
 * Checks `notification_logs` first to prevent duplicate notifications.
 */
export async function sendOwnerResponseNotification(
  supabase: SupabaseClient,
  responseId: string,
): Promise<NotificationResult> {
  const recipient = Deno.env.get('OWNER_NOTIFICATION_EMAIL');
  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail =
    Deno.env.get('RESEND_FROM_EMAIL') || 'Our Little Apology <onboarding@resend.dev>';
  const siteUrl = (Deno.env.get('PUBLIC_SITE_URL') || '').replace(/\/+$/, '');
  const dashboardLink = siteUrl ? `${siteUrl}/admin` : '/admin';

  if (!recipient || !resendApiKey) {
    const errMsg = 'Email service environment variables are not configured.';
    await supabase.from('notification_logs').insert({
      response_id: responseId,
      recipient: recipient || 'unconfigured',
      status: 'failed',
      error_message: errMsg,
    });
    return { status: 'failed', errorMessage: errMsg };
  }

  // Deduplication check: avoid sending duplicate notification if already sent or currently in-flight
  const { data: existingLog } = await supabase
    .from('notification_logs')
    .select('id, status, created_at')
    .eq('response_id', responseId)
    .in('status', ['sent', 'pending'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingLog?.status === 'sent') {
    return { status: 'skipped_duplicate' };
  }
  if (
    existingLog?.status === 'pending' &&
    Date.now() - new Date(existingLog.created_at).getTime() < 30_000
  ) {
    return { status: 'skipped_duplicate' };
  }

  const { data: pendingRow } = await supabase
    .from('notification_logs')
    .insert({
      response_id: responseId,
      recipient,
      status: 'pending',
    })
    .select('id')
    .single();

  const updateLog = async (
    status: 'sent' | 'failed',
    providerMessageId: string | null,
    errorMessage: string | null,
  ) => {
    if (pendingRow?.id) {
      await supabase
        .from('notification_logs')
        .update({
          status,
          provider_message_id: providerMessageId,
          error_message: errorMessage,
        })
        .eq('id', pendingRow.id);
    } else {
      await supabase.from('notification_logs').insert({
        response_id: responseId,
        recipient,
        status,
        provider_message_id: providerMessageId,
        error_message: errorMessage,
      });
    }
  };

  const subject = '❤️ You received a new response!';
  const textBody = [
    'Someone has submitted a response on Our Little Apology.',
    '',
    'A new response is waiting in your private dashboard.',
    '',
    `Log in to view it: ${dashboardLink}`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: Georgia, serif; background-color: #FFF8EF; padding: 32px; color: #6F5965;">
      <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border: 1px solid #F7C9D4; border-radius: 20px; padding: 32px;">
        <p style="font-size: 22px; color: #B85C78; margin: 0 0 12px 0;">❤️ You received a new response!</p>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">
          Someone has submitted a response on <strong>Our Little Apology</strong>.
        </p>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 24px 0;">
          A new response is waiting in your private dashboard. Log in to view it.
        </p>
        ${
          siteUrl
            ? `<a href="${dashboardLink}" style="display: inline-block; background: #B85C78; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-family: sans-serif; font-size: 14px; font-weight: 600;">Open Private Dashboard</a>`
            : `<p style="font-size: 13px; color: #8D7482;">Open the <strong>/admin</strong> route on your site to view it.</p>`
        }
      </div>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipient],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMessage =
        typeof data?.message === 'string'
          ? data.message
          : `Resend responded with status ${res.status}`;
      await updateLog('failed', null, errorMessage);
      return { status: 'failed', errorMessage };
    }

    const providerMessageId = typeof data?.id === 'string' ? data.id : null;
    await updateLog('sent', providerMessageId, null);

    return { status: 'sent', providerMessageId: providerMessageId ?? undefined };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown email transport error';
    await updateLog('failed', null, errorMessage);
    return { status: 'failed', errorMessage };
  }
}
