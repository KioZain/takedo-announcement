// Build from the self-contained authoring export. Requires Node 22+ and sharp 0.35.
// node scripts/build-pages.cjs /path/to/announcement/index.html
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'index.html');
const resources = new Map();

function asset(name, extension, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  const url = 'assets/' + name + '-' + hash + '.' + extension;
  resources.set(url, bytes);
  return url;
}

function decode(dataUrl) {
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
}

async function build(input) {
  if (!input || path.resolve(input) === output) {
    throw new Error('Pass the original standalone HTML as the input file.');
  }
  let html = fs.readFileSync(input, 'utf8');
  if (!html.includes('data:video/mp4;base64,')) {
    throw new Error('Expected a standalone export with embedded videos.');
  }

  // The canvas finale looks up s1 through s6 by ID, including rolls absent from the cover.
  const preloads = [];
  let roll;
  const sprites = /<image id="(s\w+)" [^>]*?href="(data:image\/png;base64,[^"]+)"\/>/g;
  for (const [tag, id, data] of html.matchAll(sprites)) {
    const usedByFinale = /^s[1-6]$/.test(id) && html.includes('class="reel"');
    if (!usedByFinale && !html.includes('href="#' + id + '"')) {
      html = html.replace(tag, '');
      continue;
    }
    const bytes = await sharp(decode(data)).webp({ quality: 94, alphaQuality: 100, effort: 5 }).toBuffer();
    if (id === 's1') {
      const thumbnail = await sharp(decode(data)).resize(208).webp({quality: 88}).toBuffer();
      roll = 'data:image/webp;base64,' + thumbnail.toString('base64');
    }
    const url = asset('cover-' + id, 'webp', bytes);
    preloads.push('<link rel="preload" as="image" href="' + url + '">');
    html = html.replace(tag, tag.replace(data, url));
  }
  html = html.replace('</title>', '</title>\n' + preloads.join('\n'));

  const icon = html.match(/<link rel="icon" href="(data:image\/png;base64,[^"]+)"/);
  if (icon) {
    const png = await sharp(decode(icon[1])).resize(64, 64).png().toBuffer();
    html = html.replace(icon[1], asset('icon', 'png', png));
  }
  html = html.replace(/data:font\/woff2;base64,[\w+/=]+/g, data => asset('font', 'woff2', decode(data)));

  // Keep direct sources for local file previews. Pages preloads the movies as blobs.
  html = html.replace(/<video id="(film-\d+)"[^>]+>/g, (tag, id) => {
    return tag
      .replace(/poster="(data:image\/jpeg;base64,[^"]+)"/, (_, data) =>
        'poster="' + asset(id + '-poster', 'jpg', decode(data)) + '"')
      .replace(/data:video\/mp4;base64,[\w+/=]+/, data => asset(id, 'mp4', decode(data)));
  });
  html = html.replace(/<img [^>]*?src="(data:image\/jpeg;base64,[^"]+)"/g, (tag, data) =>
    tag.replace(data, asset('gallery', 'jpg', decode(data))));

  // Inline the loader so it can paint before any external resource is available.
  const sizes = Object.fromEntries([...resources].map(([url, bytes]) => [url, bytes.length]));
  const loader = fs.readFileSync(path.join(__dirname, 'preloader.html'), 'utf8')
    .replace('@@ROLL@@', roll)
    .replace('@@SIZES@@', JSON.stringify(sizes, null, 2));
  html = html.replace('<body>', () => '<body>\n' + loader);

  if (!roll || html.includes('data:video/') || !html.includes('id="preloader"')) {
    throw new Error('Unexpected export markup. Check the cover and video elements.');
  }
  fs.mkdirSync(path.join(root, 'assets'), {recursive: true});
  for (const [url, bytes] of resources) {
    fs.writeFileSync(path.join(root, url), bytes);
  }
  fs.writeFileSync(output + '.new', html);
  fs.renameSync(output + '.new', output);
  console.log('Built', Buffer.byteLength(html), 'HTML bytes and', resources.size, 'assets');
}

build(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
