/**
 * Put the full soundtrack on a silent MP4. FilmCraft's own MP4 export finishes before
 * its audio encoder has, so the end of the sound goes missing; its WAV export is
 * complete. The picture is copied as is, only the sound is encoded here (and flushed).
 */
import {
  AudioSampleSink,
  AudioSampleSource,
  BufferSource,
  BufferTarget,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Input,
  MP4,
  Mp4OutputFormat,
  Output,
  WAVE,
} from '../vendor/mediabunny/mediabunny.min.mjs';

export async function addSound(videoBytes, wavBytes) {
  const picture = new Input({ source: new BufferSource(videoBytes), formats: [MP4] });
  const sound = new Input({ source: new BufferSource(wavBytes), formats: [WAVE] });
  const videoTrack = await picture.getPrimaryVideoTrack();
  const audioTrack = await sound.getPrimaryAudioTrack();

  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const video = new EncodedVideoPacketSource(await videoTrack.getCodec());
  const audio = new AudioSampleSource({ codec: 'aac', bitrate: 192_000 });
  output.addVideoTrack(video);
  output.addAudioTrack(audio);
  await output.start();

  const meta = { decoderConfig: await videoTrack.getDecoderConfig() };
  const copyPicture = async () => {
    for await (const packet of new EncodedPacketSink(videoTrack).packets()) await video.add(packet, meta);
    video.close();
  };
  const encodeSound = async () => {
    for await (const sample of new AudioSampleSink(audioTrack).samples()) {
      await audio.add(sample);
      sample.close();
    }
    audio.close();
  };
  await Promise.all([copyPicture(), encodeSound()]);
  await output.finalize();
  return new Uint8Array(output.target.buffer);
}
