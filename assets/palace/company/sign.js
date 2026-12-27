import { shortest } from '../walk-motion.js';

// A lantern next to the map, with how many others are out tonight. It's only there while
// somebody is. Pressing it holds up my own lantern, and everybody sees that.
export function companySign(root, { enabled, greet }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'walk-company';
  button.hidden = true;
  button.setAttribute('aria-keyshortcuts', 'L');
  button.innerHTML = `
    <svg viewBox="0 0 26 34" aria-hidden="true">
      <path d="M9 7.5V6a4 4 0 0 1 8 0v1.5" fill="none" stroke="#e5b870" stroke-width="1.8"/>
      <path class="glass" d="M6.5 13h13l-1.7 13H8.2z"/>
      <path d="M13 7l8 6H5zM7 26h12v2.6H7zM11 28.6h4L13 31z" fill="#e5b870"/>
      <path d="M10.6 13.5l.5 12M15.4 13.5l-.5 12" stroke="#5b3a22" stroke-width="1.1"/>
    </svg><span></span>`;
  root.querySelector('.walk-tools').append(button);
  const number = button.querySelector('span');
  let shown = 0;
  button.onclick = () => {
    if (!enabled()) return;
    greet();
    root.querySelector('.walk-track').focus({ preventScroll: true });
  };
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyL' || e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (button.hidden || !enabled() || e.target.closest?.('dialog,a,input,select,textarea,[contenteditable],iframe')) return;
    greet();
    e.preventDefault();
  });
  return {
    set light(colour) {
      button.style.setProperty('--mine', colour);
    },
    count(n) {
      if (n === shown) return;
      if (n > shown) button.animate?.([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420, easing: 'ease-out' });
      shown = n;
      button.hidden = !n;
      number.textContent = n;
      const says = `${n === 1 ? 'Somebody else is' : `${n} others are`} here. Say hello`;
      button.setAttribute('aria-label', says);
      button.title = `${says} (L)`;
    },
    // Somebody says hello, in the light of their own lantern.
    hello(colour) {
      button.style.setProperty('--theirs', colour);
      button.removeAttribute('data-greeted');
      void button.offsetWidth;
      button.dataset.greeted = '';
    }
  };
}

// On which side of me somebody is, from -1 on the left to 1 on the right.
export const side = (me, { x, z }) => Math.sin(shortest(Math.atan2(x - me.x, me.z - z) - me.yaw));
