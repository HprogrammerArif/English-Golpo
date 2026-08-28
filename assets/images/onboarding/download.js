const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Curated high quality 3D stylized educational cartoon graphics
const vectorImages = [
  {
    name: 'stories_3d.png',
    // 3D storybook & magic learning
    url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3dd44?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'audio_3d.png',
    // 3D headphone & music speech
    url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'journey_3d.png',
    // 3D trophy & achievement
    url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80'
  }
];

const destDir = path.join(__dirname);

function download(item) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(path.join(destDir, item.name));
    const proto = item.url.startsWith('https') ? https : http;
    proto.get(item.url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (res) => {
          res.pipe(file);
          file.on('finish', () => file.close(resolve));
        }).on('error', reject);
      } else {
        response.pipe(file);
        file.on('finish', () => file.close(resolve));
      }
    }).on('error', reject);
  });
}

async function main() {
  for (const img of vectorImages) {
    try {
      await download(img);
      console.log(`Successfully downloaded ${img.name}`);
    } catch (e) {
      console.error(`Error downloading ${img.name}:`, e.message);
    }
  }
}

main();
