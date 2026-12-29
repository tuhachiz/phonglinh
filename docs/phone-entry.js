import {isPhone} from './device.js';

// The template is inert until this check passes. A direct link and a launch
// from the home screen go through the same gate.
if (!isPhone()) {
  location.replace(new URL('./', import.meta.url).href);
} else {
  const boot = document.getElementById('boot');
  try {
    const styles = ['style', 'leaf', 'mobile', 'ink', 'controls', 'konoha', 'quest', 'dojo'].map(name => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = name + '.css';
      const loaded = new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = reject;
      });
      document.head.append(link);
      return loaded;
    });
    document.body.append(document.getElementById('game').content);
    await Promise.all([...styles, import('./install.js'), import('./ui.js')]);
    boot.remove();
    window.dispatchEvent(new Event('resize'));
  } catch {
    boot.textContent = 'Mất kết nối khi mở game. ';
    const retry = document.createElement('button');
    retry.textContent = 'Thử lại';
    retry.onclick = () => location.reload();
    boot.append(retry);
  }
}
