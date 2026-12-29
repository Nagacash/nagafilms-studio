/**
 * Uploads pass through a Vercel function, which rejects request bodies over 4.5 MB.
 * Larger videos are re-encoded in the browser to fit before they are sent.
 */
const LIMIT = 4_400_000;
const TARGET = 3_900_000;
const AUDIO_BITRATE = 128_000;
const MIN_VIDEO_BITRATE = 300_000;

export async function shrinkVideo(file) {
  if (!file.type?.startsWith('video/') || file.size <= LIMIT) return file;

  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output } = await import(
    '../../../lib/vendor/mediabunny/mediabunny.min.mjs'
  );
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const seconds = await input.computeDuration();
  const videoBitrate = Math.floor((TARGET * 8) / seconds - AUDIO_BITRATE);
  const height = await (await input.getPrimaryVideoTrack())?.getDisplayHeight();
  const tooLong = `This video is too large to upload. Trim it or compress it to under 4 MB.`;
  if (!height || !(videoBitrate >= MIN_VIDEO_BITRATE)) throw new Error(tooLong);

  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const conversion = await Conversion.init({
    input,
    output,
    video: {
      codec: 'avc',
      bitrate: videoBitrate,
      forceTranscode: true,
      ...(videoBitrate < 2_000_000 && height > 720 ? { height: 720 } : {}),
    },
    audio: { codec: 'aac', bitrate: AUDIO_BITRATE, forceTranscode: true },
  });
  // Never send a copy that silently lost its picture or sound.
  if (!conversion.isValid || conversion.discardedTracks.length) {
    throw new Error('This browser cannot compress that video. Upload one under 4 MB.');
  }
  await conversion.execute();
  if (output.target.buffer.byteLength > LIMIT) throw new Error(tooLong);
  return new File([output.target.buffer], `${file.name.replace(/\.\w+$/, '')}.mp4`, { type: 'video/mp4' });
}
