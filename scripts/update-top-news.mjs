// お知らせ一覧（news.html）の先頭3件を、トップページ（index.html）のお知らせ欄へ書き込む。
// Vercelが公開のたびに自動で実行する（vercel.json の buildCommand）。手元でも node scripts/update-top-news.mjs で実行できる。
import { readFileSync, writeFileSync } from 'node:fs';

const MAX = 3;
const root = new URL('../', import.meta.url);
const list = readFileSync(new URL('news.html', root), 'utf8');
const items = [...list.matchAll(
  /<a class="news" href="([^"]+)">\s*<span class="news-d">([^<]+)<\/span>\s*<span class="news-c">([^<]+)<\/span>\s*<p class="news-t">([^<]+)<\/p>\s*<\/a>/g
)].slice(0, MAX);
if (items.length < MAX) throw new Error('news.html からお知らせを読み取れませんでした');

const html = items.map(([, href, date, cat, title]) => `            <a class="news" href="${href}">
              <span class="news-d">${date}</span>
              <span class="news-c">${cat}</span>
              <span class="news-t">${title}</span>
            </a>
`).join('');

const file = new URL('index.html', root);
const top = readFileSync(file, 'utf8');
const block = /(<div class="news-list">\n)[\s\S]*?( {10}<\/div>)/;
if (!block.test(top)) throw new Error('index.html のお知らせ欄が見つかりません');
writeFileSync(file, top.replace(block, (_, a, b) => a + html + b));
console.log(items.map((i) => `${i[2]} ${i[4]}`).join('\n'));
