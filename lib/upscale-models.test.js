import { test } from 'node:test';
import assert from 'node:assert/strict';
import { upscaleJob } from './upscale-models.js';

const url = 'https://x/a.mp4';

test('video factors become ai-video-upscaler resolutions', () => {
  assert.deepEqual(upscaleJob('video', url, 2), {
    model: 'ai-video-upscaler', endpoint: 'ai-video-upscaler', params: { video_url: url, resolution: '1080p' },
  });
  assert.equal(upscaleJob('video', url, 4).params.resolution, '4k');
});

test('image upscale request is unchanged', () => {
  assert.deepEqual(upscaleJob('image', url, 4), {
    model: 'ai-image-upscaler', endpoint: 'ai-image-upscale', params: { image_url: url },
  });
});
