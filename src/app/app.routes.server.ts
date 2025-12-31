import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];

// export const serverRoutes: ServerRoute[] = [
//   {
//     path: 'api/**',
//     renderMode: RenderMode.Disabled
//   },
//   {
//     path: '**',
//     renderMode: RenderMode.Server
//   }
// ];
