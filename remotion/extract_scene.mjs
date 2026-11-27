// Extracts the stage layers and the deterministic render engine from a scene HTML page
// into <outDir>/<name>.markup.ts and <name>.engine.ts for Remotion.
// Usage: node extract_scene.mjs <html> <outDir> <name>
import fs from 'node:fs';
import path from 'node:path';
const [, , htmlPath, outDir, name] = process.argv;
const html = fs.readFileSync(htmlPath, 'utf8');

const a = html.indexOf('<svg id="world"');
const hud = html.indexOf('<svg id="hud"');
const b = html.indexOf('</svg>', hud) + 6;
if (a < 0 || hud < 0) throw new Error('stage layers not found');
const markup = html.slice(a, b).replace('<canvas id="fx"', '<canvas id="fx" width="1920" height="1080"');
fs.writeFileSync(path.join(outDir, `${name}.markup.ts`), 'export const MARKUP = ' + JSON.stringify(markup) + ';\n');

let js = html.slice(html.indexOf('(()=>{') + 6, html.indexOf('/* controls */'));
const must = (from, to) => { if (!js.includes(from)) throw new Error('pattern not found: ' + from); js = js.replace(from, to); };
must('if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);resize();', 'cv.width=1920;cv.height=1080;K=1;');
must('renderCallouts(t,c);syncControls();}', 'renderCallouts(t,c);}');
must('CO.forEach(c=>{const g=mk(', "$('callouts').innerHTML='';CO.forEach(c=>{const g=mk(");
fs.writeFileSync(path.join(outDir, `${name}.engine.ts`),
  '// @ts-nocheck\n// Generated from ' + path.basename(htmlPath) + ' by extract_scene.mjs. Edit the HTML, then regenerate.\nexport function createEngine(){\n' + js + '\nreturn render;\n}\n');
console.log(name, 'markup', markup.length, 'engine', js.length);
