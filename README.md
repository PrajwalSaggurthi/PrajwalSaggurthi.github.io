# prajwalsaggurthi.github.io

Personal site: React 19, TypeScript, Vite, Tailwind CSS v4, Motion, three.js, cannon-es.
Four themes (Classic, Modern, Funky, 3D) switchable live; three.js loads only for the 3D theme.
The 3D theme is a set of objects you operate; every model is built in code in `src/three/`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

Content lives in `src/content.ts`. `npm run deploy` builds and force-pushes `dist/` to the
`gh-pages` branch, which GitHub Pages serves.
