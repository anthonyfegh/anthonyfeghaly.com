// A third leaf in the existing map. The drawings borrow the gold and red
// inks from the postage stamps, and the plane is the one leading the walk.
const drawings = [
  `<path d="M7 32Q31 3 57 32Q31 61 7 32Z" fill="#ffefca"/>
   <circle cx="32" cy="32" r="13" fill="#398481"/><circle cx="32" cy="32" r="7" fill="#153e3d"/>
   <path d="M15 16Q30 5 49 16M14 9L13 17 20 18M50 9L51 17 44 18" fill="none" stroke="#ad4933"/>
   <path d="M15 46 12 50M23 51 21 55M32 52V57M41 51 43 55M49 46 52 50" stroke-width="1.8"/>
   <circle cx="36" cy="28" r="3" fill="#ffefca" stroke="none"/>`,
  `<g transform="rotate(-14 22 32)" fill="#b04b34">
     <path d="M14 41Q6 21 16 19Q28 17 27 39ZM15 46 27 44V51Q17 58 15 46Z"/>
     <path d="M14 32 23 30M15 36 23 34" stroke="#efbe72" stroke-width="1.6"/>
   </g>
   <g transform="translate(30 -11) rotate(12 18 32)" fill="#286664">
     <path d="M12 39Q10 19 21 18Q32 17 25 41ZM12 44 24 46Q21 58 12 51Z"/>
     <path d="M15 30 23 32M15 34 22 36" stroke="#efbe72" stroke-width="1.6"/>
   </g>
   <path d="M8 16 5 13M14 12 12 7M22 10 23 6M51 46 56 48M48 51 52 55M42 54 43 59" stroke="#ad4933"/>`,
  `<path d="M5 25 58 9 43 45 29 36 18 46 20 31Z" fill="#fff2ce"/>
   <path d="M18 46 20 31 58 9 27 34Z" fill="#e0aa53"/>
   <path d="M27 34 18 46 29 36M43 45 37 41 46 35Z" fill="#b0492f"/>
   <path d="M9 35Q2 54 16 55Q26 57 28 50T19 48Q13 52 23 56T50 51" fill="none" stroke-dasharray="2 4.5" stroke="#9c412e"/>`,
  `<g transform="rotate(-10 21 34)">
     <path d="M17 17a4 4.5 0 0 1 8 0" fill="none"/>
     <path d="M12 25 21 17 30 25Z" fill="#b0492f"/><path d="M13 25H29L27 45H15Z" fill="#f5c469"/>
     <path d="M12 45H30V49H12Z" fill="#b0492f"/><path d="M18.5 26 19 44M23.5 26 23 44" stroke-width="1.6"/>
   </g>
   <g transform="translate(24 -5) rotate(9 21 34)">
     <path d="M17 17a4 4.5 0 0 1 8 0" fill="none"/>
     <path d="M12 25 21 17 30 25Z" fill="#286664"/><path d="M13 25H29L27 45H15Z" fill="#9fe0cd"/>
     <path d="M12 45H30V49H12Z" fill="#286664"/><path d="M18.5 26 19 44M23.5 26 23 44" stroke-width="1.6"/>
   </g>
   <path d="M31 6V11M22 8 24 12M40 7 38 11" stroke="#ad4933"/>`
];
const lines = [
  [
    'Look around',
    'Drag, scroll sideways or use ← →. R turns around. Space levels the view.',
    'Swipe to look. The arrow turns you around. Tap the stick to level.<span class="guide-motion"> The phone icon enables motion.</span>'
  ],
  [
    'Walk',
    'Click the ground, scroll or use WASD. Hold Shift to run.',
    'Tap the ground or steer with your left thumb. Swipe with your right to look.'
  ],
  [
    'Follow the plane',
    'Click a distant object to walk over. Click again when it glows. Esc stops the walk.',
    'Tap a distant object to walk over. Tap again when it glows. Stop with ×.'
  ],
  [
    'Say hello',
    'Everybody with a lantern is here right now. Click on them or press L.',
    'Everybody with a lantern is here right now. Tap on them.'
  ]
];
export function walkGuide(map) {
  map
    .querySelector('.plan-heading [role=group]')
    .insertAdjacentHTML(
      'beforeend',
      '<button type="button" aria-controls="walk-guide" aria-pressed="false">Guide</button>'
    );
  const guide = document.createElement('div');
  guide.id = 'walk-guide';
  guide.hidden = true;
  guide.innerHTML =
    lines
      .map(
        ([head, keys, touch], i) => `
    <div class="guide-lesson">
      <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#193e3a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${drawings[i]}</svg>
      <div><strong>${head}</strong><span class="guide-keys">${keys}</span><span class="guide-touch">${touch}</span></div>
    </div>`
      )
      .join('') +
    `
      <label class="turn-dial">Look speed
        <input type="range" class="look-speed" min="0.5" max="1.75" step="0.05" value="1">
        <output></output>
      </label>`;
  map.querySelector('.plan-key').before(guide);
  const input = guide.querySelector('input'),
    output = guide.querySelector('output');
  const storageKey = 'palace.turnSpeed';
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) input.value = saved;
  } catch {}
  function reflect() {
    output.value = Math.round(input.valueAsNumber * 100) + '%';
    input.setAttribute('aria-valuetext', output.value);
  }
  input.addEventListener('input', reflect);
  input.addEventListener('change', () => {
    try {
      localStorage.setItem(storageKey, input.value);
    } catch {}
  });
  reflect();
  return guide;
}
