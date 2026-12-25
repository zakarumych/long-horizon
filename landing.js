const client = document.querySelector('#client');
const screenPanel = client.querySelector('.screen');
const frame = document.createElement('iframe');
frame.title = 'Long Horizon offline game';
frame.src = './client.html';
const fullscreen = document.querySelector('#fullscreen');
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
  screenPanel.append(frame);
  frame.focus();
};

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await screenPanel.requestFullscreen();
  frame.focus();
};
document.onfullscreenchange = () => {
  fullscreen.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
  fullscreen.setAttribute('aria-label', fullscreen.title);
};

function askToExit() {
  confirmExit.returnValue = '';
  confirmExit.showModal();
}

document.querySelector('#exit').onclick = askToExit;
client.oncancel = event => {
  event.preventDefault();
  askToExit();
};
confirmExit.onclose = () => {
  if (confirmExit.returnValue === 'exit') {
    if (document.fullscreenElement) document.exitFullscreen();
    client.close();
    frame.remove();
  } else {
    frame.focus();
  }
};
