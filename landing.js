const client = document.querySelector('#client');
const screenPanel = client.querySelector('.screen');
const frame = document.createElement('iframe');
frame.title = 'Long Horizon offline game';
frame.src = './client.html#offline';
const fullscreen = document.querySelector('#fullscreen');
const confirmExit = document.querySelector('#confirm-exit');

for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => document.getElementById(button.getAttribute('aria-controls')).showModal();
}

document.querySelector('#play').onclick = () => {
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
