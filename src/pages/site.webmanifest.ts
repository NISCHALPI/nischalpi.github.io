// Web app manifest (home-screen name and icons), filled in from profile.yaml.
import type { APIRoute } from 'astro';
import { SITE } from '../config';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: SITE.name,
      short_name: SITE.name.split(' ')[0],
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: '#131916',
      background_color: '#131916',
      display: 'browser',
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
