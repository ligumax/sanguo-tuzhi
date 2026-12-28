// Synthesized, optional ambience: starts only after a deliberate user click.
window.SANGUO_ATMOSPHERE = (() => {
  let ctx,
    master,
    enabled = false,
    epoch = 0;
  const getButton = () => document.querySelector('#map-sound');
  function update() {
    const b = getButton();
    if (b) {
      b.setAttribute('aria-pressed', String(enabled));
      b.textContent = enabled ? '山风 · 已开启' : '听山风';
    }
  }
  function stop() {
    epoch++;
    enabled = false;
    const old = ctx;
    ctx = null;
    master = null;
    if (old) old.close().catch(() => {});
    update();
  }
  async function toggle() {
    if (enabled || ctx) {
      stop();
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) {
      const b = getButton();
      if (b) {
        b.textContent = '此浏览器暂不支持环境音';
        b.disabled = true;
      }
      return;
    }
    const generation = ++epoch;
    try {
      const ac = new Audio();
      ctx = ac;
      const output = ac.createGain();
      master = output;
      output.gain.value = 0;
      output.connect(ac.destination);
      const buffer = ac.createBuffer(2, ac.sampleRate * 8, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const samples = buffer.getChannelData(ch);
        let previous = 0;
        for (let i = 0; i < samples.length; i++) {
          previous = (previous + 0.018 * (Math.random() * 2 - 1)) / 1.018;
          samples[i] = previous * 3;
        }
        // Crossfade the edges to avoid a click when the loop wraps.
        const fade = Math.floor(ac.sampleRate * 0.15);
        for (let i = 0; i < fade; i++) {
          samples[i] *= i / fade;
          samples[samples.length - 1 - i] *= i / fade;
        }
      }
      const wind = ac.createBufferSource();
      wind.buffer = buffer;
      wind.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;
      const breath = ac.createOscillator(),
        depth = ac.createGain();
      breath.frequency.value = 0.075;
      depth.gain.value = 180;
      breath.connect(depth);
      depth.connect(filter.frequency);
      wind.connect(filter);
      filter.connect(output);
      wind.start();
      breath.start();
      await ac.resume();
      if (epoch !== generation || ctx !== ac || !getButton() || document.hidden) {
        if (ctx === ac) stop();
        return;
      }
      output.gain.setTargetAtTime(0.3, ac.currentTime, 0.6);
      enabled = true;
      update();
    } catch (e) {
      if (epoch !== generation) return;
      stop();
      const b = getButton();
      if (b) b.textContent = '环境音未开启，点击重试';
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', stop);
  return { toggle, stop };
})();
