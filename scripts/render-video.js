#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const configFile = process.argv[2];

if (!configFile) {
  console.error('Usage: node scripts/render-video.js <config-json-file>');
  process.exit(1);
}

if (!fs.existsSync(configFile)) {
  console.error(`Config file not found: ${configFile}`);
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));

console.log('📹 Video Render Configuration:');
console.log(`   Video: ${config.videoFileName}`);
console.log(`   Style: ${config.style}`);
console.log(`   Captions: ${config.captions.length} segments`);
console.log('\n📝 Next steps:');
console.log('1. Update remotion/Root.tsx with the video path and captions');
console.log('2. Run: yarn render');
console.log('3. The rendered video will be in: out/video.mp4');

