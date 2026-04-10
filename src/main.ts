import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

async function enableMockApi() {
  if (typeof window === 'undefined') {
    return;
  }

  const { worker } = await import('./mocks/browser');
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });
}

void (async () => {
  await enableMockApi();
  await bootstrapApplication(App, appConfig);
})().catch((err) => console.error(err));
