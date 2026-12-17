import { copyFileSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// 1. Copia dist/404/index.html → dist/404.html e remove dist/404/ para não expor /404/ como página 200
copyFileSync('dist/404/index.html', 'dist/404.html');
rmSync('dist/404', { recursive: true, force: true });
console.log('✓ dist/404.html criado e pasta dist/404 removida');

// 2. Remove título template duplicado onde o vite-react-ssg já injetou <title data-rh="true">
function cleanDuplicateTitles(dir) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      cleanDuplicateTitles(fullPath);
    } else if (entry.endsWith('.html')) {
      let content = readFileSync(fullPath, 'utf8');
      if (content.includes('<title data-rh="true">')) {
        // Remove qualquer <title> estático de template que não seja o gerado por página
        const cleaned = content.replace(/<title>(.*?)<\/title>/g, '');
        if (cleaned !== content) {
          writeFileSync(fullPath, cleaned, 'utf8');
        }
      }
    }
  }
}

cleanDuplicateTitles('dist');
console.log('✓ Títulos duplicados limpos nas páginas estáticas');

