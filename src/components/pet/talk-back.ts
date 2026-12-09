/**
 * "Repeat after me", like Talking Tom: record a few seconds from the mic and
 * play it back higher and faster in Ami's voice.
 */
export type TalkBack = { start: () => Promise<void>; stop: () => void; dispose: () => void };

export function createTalkBack(handlers: { onPlay: () => void; onEnd: () => void; onError: (kind: "denied" | "unsupported") => void }): TalkBack {
  let stream: MediaStream | null = null;
  let rec: MediaRecorder | null = null;
  let chunks: Blob[] = [];
  let ctx: AudioContext | null = null;
  let timer = 0;

  async function playBack(blob: Blob) {
    ctx ??= new AudioContext();
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 1.55; // higher and quicker: a cheeky little voice
    const gain = ctx.createGain(); gain.gain.value = 1.15;
    src.connect(gain).connect(ctx.destination);
    src.onended = handlers.onEnd;
    handlers.onPlay();
    src.start();
  }

  return {
    async start() {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { handlers.onError("unsupported"); return; }
      try { stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch { handlers.onError("denied"); return; }
      chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => { const blob = new Blob(chunks, { type: rec?.mimeType || "audio/webm" }); if (blob.size > 800) playBack(blob).catch(() => handlers.onEnd()); else handlers.onEnd(); };
      rec.start();
      timer = window.setTimeout(() => { if (rec?.state === "recording") rec.stop(); }, 6000); // short phrases only
    },
    stop() { window.clearTimeout(timer); if (rec?.state === "recording") rec.stop(); },
    dispose() { window.clearTimeout(timer); if (rec?.state === "recording") rec.stop(); stream?.getTracks().forEach((t) => t.stop()); ctx?.close().catch(() => {}); },
  };
}
