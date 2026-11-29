const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const sharp = require('sharp');

function fetchBuffer(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers: { 'User-Agent': 'FYRentBot/1.0 (contact@fyrentcar.id)' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let redirectUrl = res.headers.location;
        if (redirectUrl.startsWith('/')) {
          const u = new URL(url);
          redirectUrl = u.origin + redirectUrl;
        }
        return fetchBuffer(redirectUrl).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error('HTTP ' + res.statusCode + ' for ' + url));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function getCommonsThumb(title, width = 1280) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(title) + '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=' + width + '&format=json';
  const buf = await fetchBuffer(url);
  const data = JSON.parse(buf.toString('utf8'));
  const page = Object.values(data.query.pages)[0];
  const info = page.imageinfo?.[0];
  if (!info) throw new Error('No info for ' + title);
  return {
    thumbUrl: info.thumburl || info.url,
    originalUrl: info.url,
    descUrl: info.descriptionurl,
    artist: (info.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim(),
    license: info.extmetadata?.LicenseShortName?.value || 'CC BY-SA'
  };
}

async function main() {
  const cars = [
    { slug: 'toyota-agya', title: 'File:2023 Toyota Agya GR Sport (Indonesia) front view.jpg', model: 'Toyota Agya' },
    { slug: 'honda-brio', title: 'File:2023 Honda Brio RS (Indonesia) front view.jpg', model: 'Honda Brio' },
    { slug: 'toyota-yaris', title: 'File:2018 Toyota Yaris TRD Sportivo Heykers (Indonesia) front view.jpg', model: 'Toyota Yaris' },
    { slug: 'honda-jazz', title: 'File:2015 Honda Jazz 1.5 RS (front right), Kelapa Gadng, North Jakarta.jpg', model: 'Honda Jazz' },
    { slug: 'toyota-avanza', title: 'File:2021 Toyota Avanza 1.5 G Toyota Safety Sense (Indonesia) front view 01.jpg', model: 'Toyota Avanza' },
    { slug: 'mitsubishi-xpander', title: 'File:2021 Mitsubishi Xpander Ultimate facelift (Indonesia) front view 02.jpg', model: 'Mitsubishi Xpander' },
    { slug: 'toyota-rush', title: 'File:2024 Toyota Rush GR Sport (Indonesia) front view.jpg', model: 'Toyota Rush' },
    { slug: 'toyota-fortuner', title: 'File:2021 Toyota Fortuner SRZ 2.7 4x2 (Indonesia) front view 01.jpg', model: 'Toyota Fortuner' },
    { slug: 'toyota-hiace-commuter', title: 'File:2017 Toyota HiAce (front), Batu City.jpg', model: 'Toyota HiAce Commuter' },
    { slug: 'isuzu-elf', title: 'File:Isuzu NKR55 microbus in Jakarta 20110324.jpg', model: 'Isuzu Elf' },
    { slug: 'toyota-alphard', title: 'File:Toyota Alphard, Johor Bahru (P1110139).jpg', model: 'Toyota Alphard' },
    { slug: 'toyota-camry', title: 'File:2019 Toyota Camry 2.5 V (front), West Surabaya.jpg', model: 'Toyota Camry' },
  ];

  const heroes = [
    { id: 'hero-1', title: 'File:Gray SUV mountains banff (Unsplash).jpg', desc: 'SUV keluarga di jalan pegunungan Banff yang luas' },
    { id: 'hero-2', title: 'File:Toyota Land Cruiser 300 4x4 VXR 2024 (6).jpg', desc: 'SUV Toyota Land Cruiser di Maharlika Highway' },
    { id: 'hero-3', title: 'File:Off Road SUV on snowy mountain (Unsplash).jpg', desc: 'SUV keluarga di jalan pegunungan bersalju' },
  ];

  const carCredits = [];
  const mobilDir = path.join(process.cwd(), 'public', 'images', 'mobil');
  if (!fs.existsSync(mobilDir)) fs.mkdirSync(mobilDir, { recursive: true });

  console.log('Downloading 12 cars...');
  for (const car of cars) {
    try {
      const meta = await getCommonsThumb(car.title, 1280);
      const rawBuf = await fetchBuffer(meta.thumbUrl);
      const outPath = path.join(mobilDir, car.slug + '.jpg');
      
      const optimized = await sharp(rawBuf)
        .resize({ width: 1200, withoutEnlargement: true })
        .jpeg({ quality: 85, progressive: true })
        .toBuffer();

      fs.writeFileSync(outPath, optimized);
      const stats = fs.statSync(outPath);
      console.log('Saved', car.slug + '.jpg', (stats.size / 1024).toFixed(1) + ' KB');

      carCredits.push({
        file: car.slug + '.jpg',
        model: car.model,
        author: meta.artist || 'Wikimedia Commons Contributor',
        license: meta.license,
        source: meta.descUrl
      });
    } catch (err) {
      console.error('Failed car:', car.slug, err.message);
    }
  }

  // Generate public/images/mobil/CREDITS.md
  let creditsMd = '# Kredit Gambar Mobil FY Rent Car\n\n' +
    'Foto mobil penumpang nyata asli Indonesia berlisensi bebas dari Wikimedia Commons.\n\n' +
    '| File | Model Mobil | Fotografer / Kontributor | Lisensi | Sumber |\n' +
    '|---|---|---|---|---|\n';

  for (const c of carCredits) {
    creditsMd += `| \`${c.file}\` | ${c.model} | ${c.author} | ${c.license} | [Wikimedia Commons](${c.source}) |\n`;
  }
  fs.writeFileSync(path.join(mobilDir, 'CREDITS.md'), creditsMd, 'utf8');
  console.log('Generated public/images/mobil/CREDITS.md');

  // Heroes
  console.log('Downloading heroes (landscape >= 1920px)...');
  const heroCredits = [];
  for (const h of heroes) {
    try {
      const meta = await getCommonsThumb(h.title, 2048);
      const rawBuf = await fetchBuffer(meta.thumbUrl);
      const outPath = path.join(process.cwd(), 'public', 'images', h.id + '.jpg');

      const optimized = await sharp(rawBuf)
        .resize({ width: 1920, height: 1080, fit: 'cover' })
        .jpeg({ quality: 82, progressive: true })
        .toBuffer();

      fs.writeFileSync(outPath, optimized);
      const stats = fs.statSync(outPath);
      console.log('Saved', h.id + '.jpg', (stats.size / 1024).toFixed(1) + ' KB');

      heroCredits.push({
        file: h.id + '.jpg',
        desc: h.desc,
        author: meta.artist,
        license: meta.license,
        source: meta.descUrl
      });
    } catch (err) {
      console.error('Failed hero:', h.id, err.message);
    }
  }

  // Category images
  console.log('Generating category images...');
  const catMapping = [
    { out: 'kategori-city-car-lcgc.jpg', srcCar: 'honda-brio.jpg' },
    { out: 'kategori-hatchback.jpg', srcCar: 'toyota-yaris.jpg' },
    { out: 'kategori-mpv.jpg', srcCar: 'toyota-avanza.jpg' },
    { out: 'kategori-suv-crossover.jpg', srcCar: 'toyota-fortuner.jpg' },
    { out: 'kategori-minibus-commuter.jpg', srcCar: 'toyota-hiace-commuter.jpg' },
    { out: 'kategori-mewah-sedan.jpg', srcCar: 'toyota-alphard.jpg' },
  ];

  for (const cm of catMapping) {
    const src = path.join(mobilDir, cm.srcCar);
    const dest = path.join(process.cwd(), 'public', 'images', cm.out);
    if (fs.existsSync(src)) {
      const optimized = await sharp(src)
        .resize({ width: 1200, height: 800, fit: 'cover' })
        .jpeg({ quality: 85, progressive: true })
        .toBuffer();
      fs.writeFileSync(dest, optimized);
      console.log('Saved category', cm.out, (optimized.length / 1024).toFixed(1) + ' KB');
    }
  }
}

main().catch(console.error);
