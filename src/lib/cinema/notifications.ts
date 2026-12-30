import {demoMode, pendingNotifications, deliveredNotification} from './orders';
import {sendTelegramText} from '@/lib/notifications';
import {relayHeaders} from '@/lib/reservation-security';

async function deliver(text: string) {
  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL === '1') {
    return sendTelegramText(text);
  }
  const body = JSON.stringify({kind:'cinema-notification', text});
  const response = await fetch('https://pappare.vercel.app/api/cinema-notifications', {
    method:'POST',
    headers:{'Content-Type':'application/json', ...relayHeaders(body)},
    body,
    redirect:'error',
    signal:AbortSignal.timeout(12000),
  });
  return response.ok && (await response.json()).ok === true;
}

// The webhook, the checkout and the retry worker may all request a flush at once.
let running: Promise<void> | undefined;
export async function flushCinemaNotifications() {
  if (demoMode() || running) return;
  running = (async () => {
    for (const item of await pendingNotifications()) {
      try {
        if (!await deliver(String(item.text))) return;
        await deliveredNotification(String(item.id));
      } catch {
        console.error('Cinema notification delivery failed; retained for retry');
        return;
      }
    }
  })();
  try {
    await running;
  } finally {
    running = undefined;
  }
}
