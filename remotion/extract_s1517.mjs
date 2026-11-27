// Extracts scenes-15-17.html into src/s1517.markup.ts and src/s1517.engine.ts.
// createEngine(scene) renders Scene 15 or Scene 17. Usage: node extract_s1517.mjs <html> <outDir>
import fs from 'node:fs';
import path from 'node:path';
const [, , htmlPath, outDir] = process.argv;
const html = fs.readFileSync(htmlPath, 'utf8');
const a = html.indexOf('<svg id="world"');
const hud = html.indexOf('<svg id="hud"');
const markup = html.slice(a, html.indexOf('</svg>', hud) + 6).replace('<canvas id="fx"', '<canvas id="fx" width="1920" height="1080"');
fs.writeFileSync(path.join(outDir, 's1517.markup.ts'), 'export const MARKUP = ' + JSON.stringify(markup) + ';\n');

let js = html.slice(html.indexOf('(()=>{') + 6, html.indexOf('/* controls */'));
const must = (from, to) => { if (!js.includes(from)) throw new Error('pattern not found: ' + from); js = js.replace(from, to); };
must('if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);resize();', 'cv.width=1920;cv.height=1080;K=1;');
must('  syncControls();\n}', '}');
must('let scene=15;', 'let scene=SCENE;');
must('const GAPS=[', "$('gaps').innerHTML='';$('slots').innerHTML='';$('callouts').innerHTML='';$('split').innerHTML='';\nconst GAPS=[");
fs.writeFileSync(path.join(outDir, 's1517.engine.ts'),
  '// @ts-nocheck\n// Generated from ' + path.basename(htmlPath) + ' by extract_s1517.mjs. Edit the HTML, then regenerate.\nexport function createEngine(SCENE){\n' + js + '\nreturn render;\n}\n');
console.log('markup', markup.length, 'engine', js.length);
