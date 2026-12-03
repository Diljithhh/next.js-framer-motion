export const CONTACT_EMAIL = 'diljithdevflutter@gmail.com';

export interface ContactFields {
  name: string;
  email: string;
  company: string;
  message: string;
}

export async function sendContact(
  fields: ContactFields,
  accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  if (!accessKey?.trim()) {
    throw new Error(`The contact form is temporarily unavailable. Please email ${CONTACT_EMAIL} directly.`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetcher('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        access_key: accessKey.trim(),
        name: fields.name.trim(),
        email: fields.email.trim(),
        replyto: fields.email.trim(),
        company: fields.company.trim(),
        message: fields.message.trim(),
        subject: 'New portfolio project enquiry',
        from_name: 'Diljith Portfolio',
        botcheck: false,
      }),
    });
    const result: unknown = await response.json();
    if (!response.ok || !result || typeof result !== 'object' || !('success' in result) || result.success !== true) {
      throw new Error('Submission was not accepted');
    }
  } catch {
    // Do not clear the form or claim delivery if the provider rejects or times out.
    throw new Error(`We couldn't confirm your message was sent. Please try again or email ${CONTACT_EMAIL} directly.`);
  } finally {
    clearTimeout(timeout);
  }
}
