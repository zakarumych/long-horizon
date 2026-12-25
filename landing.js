const client = document.querySelector('#client');
const frame = document.createElement('iframe');
frame.title = client.getAttribute('aria-label');
frame.allowFullscreen = true;
frame.src = './client.html';
const confirmExit = document.querySelector('#confirm-exit');
const play = document.querySelector('#play');
const playStatus = document.querySelector('#play-status');

async function webGPUFailureReason() {
  if (!window.isSecureContext) {
    return 'WebGPU requires a secure connection. Open this page over HTTPS or on localhost.';
  }
  if (!navigator.gpu?.requestAdapter) {
    return 'WebGPU is unavailable in this browser. Update your browser or try one with WebGPU enabled.';
  }

  let reason = 'This browser can’t display a WebGPU canvas. Try another browser with WebGPU support.';
  try {
    if (!document.createElement('canvas').getContext('webgpu')) return reason;

    reason = 'WebGPU couldn’t find a compatible GPU. Check hardware acceleration or try another device.';
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return reason;

    reason = 'WebGPU couldn’t start the graphics device. Restart your browser or try another device.';
    const device = await adapter.requestDevice();
    device.destroy();
    return '';
  } catch {
    return reason;
  }
}

playStatus.textContent = 'Checking WebGPU support…';
webGPUFailureReason().then(reason => {
  playStatus.textContent = reason;
  play.disabled = Boolean(reason);
});

for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => document.getElementById(button.getAttribute('aria-controls')).showModal();
}

play.onclick = () => {
  client.showModal();
  client.append(frame);
  frame.focus();
};

async function askToExit() {
  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch (error) {
      console.warn('Could not exit fullscreen', error);
    }
  }
  if (!client.open || confirmExit.open) return;
  confirmExit.returnValue = '';
  confirmExit.showModal();
}

frame.addEventListener('aethos-close', askToExit);
client.oncancel = event => {
  event.preventDefault();
  askToExit();
};
confirmExit.onclose = () => {
  if (confirmExit.returnValue === 'exit') {
    client.close();
    frame.remove();
    play.focus();
  } else {
    frame.focus();
    frame.contentDocument?.activeElement?.focus();
  }
};
