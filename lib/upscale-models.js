// ai-image-upscaler takes no factor: it returns a fixed 4x result. Its MuAPI endpoint is ai-image-upscale.
// ai-video-upscaler takes a target resolution instead of a factor.
const VIDEO_RESOLUTION = { 2: '1080p', 4: '4k' };

/** The MuAPI model, endpoint and inputs for one download upscale. */
export function upscaleJob(kind, url, factor) {
  if (kind === 'video') {
    const model = 'ai-video-upscaler';
    return { model, endpoint: model, params: { video_url: url, resolution: VIDEO_RESOLUTION[factor] } };
  }
  return { model: 'ai-image-upscaler', endpoint: 'ai-image-upscale', params: { image_url: url } };
}
