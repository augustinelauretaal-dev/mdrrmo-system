import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Make Pusher available globally (required by laravel-echo)
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).Pusher = Pusher;
}

let echoInstance: Echo<'reverb'> | null = null;

export function getEcho(token: string): Echo<'reverb'> {
  // Reuse existing instance if token hasn't changed
  if (echoInstance) return echoInstance;

  echoInstance = new Echo({
    broadcaster: 'reverb',
    key: process.env.NEXT_PUBLIC_WS_KEY || 'mdrrmo-key',
    wsHost: process.env.NEXT_PUBLIC_WS_HOST || 'localhost',
    wsPort: Number(process.env.NEXT_PUBLIC_WS_PORT) || 8080,
    wssPort: Number(process.env.NEXT_PUBLIC_WS_PORT) || 8080,
    forceTLS: false,
    enabledTransports: ['ws'],
    authEndpoint: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/broadcasting/auth`,
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    },
  });

  return echoInstance;
}

export function disconnectEcho(): void {
  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }
}
