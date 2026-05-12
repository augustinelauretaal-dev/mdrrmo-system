import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
  interface Window {
    Pusher: typeof Pusher;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Echo: Echo<any>;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let echoInstance: Echo<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function initializeEcho(token: string): Echo<any> {
  if (typeof window === 'undefined') throw new Error('Echo requires browser environment');

  window.Pusher = Pusher;

  echoInstance = new Echo({
    broadcaster: 'reverb',
    key: process.env.NEXT_PUBLIC_WS_KEY || 'mdrrmo-key',
    wsHost: process.env.NEXT_PUBLIC_WS_HOST || 'localhost',
    wsPort: Number(process.env.NEXT_PUBLIC_WS_PORT) || 8080,
    wssPort: Number(process.env.NEXT_PUBLIC_WS_PORT) || 8080,
    forceTLS: false,
    enabledTransports: ['ws', 'wss'],
    auth: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  window.Echo = echoInstance;
  return echoInstance;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getEcho(): Echo<any> | null {
  return echoInstance;
}

export function disconnectEcho(): void {
  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }
}
