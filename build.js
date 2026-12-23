import { readFileSync as r, writeFileSync as w, mkdirSync } from 'node:fs'; // bun build.js -> dist/index.html, one file, no network
const out = await Bun.build({ entrypoints: ['src/main.js'], minify: true, target: 'browser' }); if (!out.success) { console.error(out.logs); process.exit(1); }
const b = (f) => r(`fonts/${f}.woff2`).toString('base64'); const css = r('src/style.css', 'utf8').replace('JERSEYTEN', b('jersey10')).replace('JERSEY', b('jersey')); const js = (await out.outputs[0].text()).replaceAll('</script', '<\\/script');
mkdirSync('dist', { recursive: true }); const html = r('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js); w('dist/index.html', html); console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB');
