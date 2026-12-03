import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendContact } from '../src/lib/contact';

const fields = { name: ' Client ', email: 'client@example.com', company: 'Example', message: 'Project details' };

test('contact sends the enquiry with the visitor as reply-to', async () => {
  let payload: Record<string, unknown> | undefined;
  const fetcher = (async (url, init) => {
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(init?.method, 'POST');
    payload = JSON.parse(init?.body as string);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as typeof fetch;
  await sendContact(fields, 'verified-test-key', fetcher);
  assert.equal(payload?.access_key, 'verified-test-key');
  assert.equal(payload?.replyto, fields.email);
  assert.equal(payload?.name, 'Client');
  assert.equal(payload?.message, fields.message);
  assert.equal(payload?.botcheck, false);
});

test('contact refuses to send without a configured access key', async () => {
  await assert.rejects(sendContact(fields, '', async () => { throw new Error('Fetch must not run'); }), /temporarily unavailable/);
});

test('contact does not report success for provider errors or broken connections', async () => {
  for (const [status, body] of [[200, { success: false }], [429, { success: false }], [500, { success: true }], [200, {}]] as const) {
    await assert.rejects(sendContact(fields, 'test-key', async () => new Response(JSON.stringify(body), { status })), /couldn't confirm/);
  }
  await assert.rejects(sendContact(fields, 'test-key', async () => { throw new Error('Network error'); }), /couldn't confirm/);
  await assert.rejects(sendContact(fields, 'test-key', async () => new Response('invalid json')), /couldn't confirm/);
});
