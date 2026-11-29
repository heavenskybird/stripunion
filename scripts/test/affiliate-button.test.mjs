import assert from 'node:assert';
import fs from 'node:fs';

const content = fs.readFileSync('src/components/AffiliateButton.astro', 'utf8');

const required = [
  'data-stripcash-campaign-id',
  'data-stripcash-creative-id',
  'data-stripcash-source-id',
  'data-stripcash-p1',
  'data-stripcash-p2',
  'data-avcams-target-domain',
  'data-avcams-path',
  'buildAvcamsUrl('
];

for (const r of required) {
  assert.ok(content.includes(r), `AffiliateButton missing required part: ${r}`);
}

console.log('AffiliateButton contains all required attributes and builder.');