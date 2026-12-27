import { roomStop, cottageStart, outsideStep } from './cottage-plan.js';

// Closely spaced objects get their own fold in the village map. The seven
// ink drawings occupy the wall or corner where the object actually stands.
const drawings = {
  gramophone: [
    16,
    18,
    'Music',
    `
    <path d="M56 52C91 16 32 41 61 19" fill="none" stroke="#975027" stroke-width="8"/>
    <path d="M13 16Q27 48 59 33L38 4Z" fill="#c77c23"/>
    <ellipse cx="30" cy="21" rx="24" ry="15" transform="rotate(-32 30 21)" fill="#ffd46a"/>
    <path d="M15 31L40 9Q18 14 15 31Z" fill="#a45727"/>
    <path d="M12 48H74V62H12Z" fill="#81472d"/><ellipse cx="39" cy="46" rx="22" ry="4" fill="#223339"/>
    <path d="M25 55H60" stroke="#ffb951" stroke-width="3"/>`
  ],
  telephone: [
    47,
    18,
    'Socials',
    `
    <path d="M26 20H58L73 50 68 59H13L9 50Z" fill="#be4631"/>
    <path d="M4 28C-6 0 86 0 76 28L55 30 52 21H28L25 30Z" fill="#892e22"/>
    <circle cx="41" cy="39" r="13" fill="#fabc59" stroke="#863324" stroke-width="4"/>
    <circle cx="41" cy="39" r="10" stroke="#8e3932" stroke-width="4" stroke-dasharray="3 3" fill="none"/>`
  ],
  cup: [
    81,
    18,
    'Achievements',
    `
    <path d="M25 12H8Q9 32 31 33M56 12H72Q72 32 49 33" stroke="#904721" stroke-width="5" fill="none"/>
    <path d="M19 5H62Q60 31 44 38V47L55 51H25L36 47V38Q19 30 19 5Z" fill="#d48724"/>
    <path d="M39 12L43 19 53 20 46 26 37 31 33 23 27 18 36 18Z" fill="#ffeb91"/>
    <path d="M18 51H62V61H18Z" fill="#633627"/>`
  ],
  handheld: [
    16,
    50,
    'Hobbies',
    `
    <g transform="rotate(-12 40 31)">
    <rect x="17" y="2" width="46" height="59" rx="7" fill="#256563"/>
    <path d="M23 7H57V33H23Z" fill="#112d3a"/>
    <path d="M25 30L36 19 45 26 50 20 55 30Z" fill="#7abd85"/><circle cx="46" cy="14" r="4" fill="#f5c061"/>
    <path d="M31 39V53M24 46H38" stroke="#ffe0a4" stroke-width="5"/>
    <circle cx="53" cy="44" r="5" fill="#ee7951"/></g>`
  ],
  drafting: [
    83,
    51,
    'Work',
    `
    <path d="M7 6H73V56H7Z" stroke="#743e28" stroke-width="4" fill="#c3834d"/>
    <path d="M10 15L38 12 41 40 14 43Z" fill="#ffebac"/>
    <path d="M45 16L69 19 65 47 42 45Z" fill="#22516a"/>
    <ellipse cx="26" cy="27" rx="7" ry="9" fill="#94ac35" transform="rotate(32 26 27)"/>
    <circle cx="55" cy="32" r="7" stroke="#ffa447" fill="none" stroke-width="3"/>`
  ],
  sports: [
    16,
    82,
    'Sports',
    `
    <g transform="rotate(-26 40 32)">
    <circle cx="40" cy="32" r="28" fill="#b46535" stroke="#76412a" stroke-width="3"/>
    <path d="M40 4V60M30 7Q5 30 30 58M50 7Q75 34 50 58M13 26H67M14 39H65" stroke="#753622" stroke-width="2" fill="none"/>
    <path d="M34 22H46M34 28H46M34 35H46M34 42H46" stroke="#ffdfb6" stroke-width="3"/></g>`
  ]
};
export function roomLeaf(host, enter) {
  const grid = host.querySelector('#walk-room');
  grid.innerHTML = `
    <svg viewBox="0 0 700 500" aria-hidden="true">
      <path d="M14 14H686V486H444M256 486H14Z" fill="none" stroke="#b48b60" stroke-width="13"/>
      <path d="M15 137H686M15 350H180M15 350H178V138M530 138V350H686" fill="none" stroke="#b48b60" stroke-width="3" stroke-dasharray="5 7"/>
      <rect x="212" y="177" width="276" height="153" fill="#a34634" rx="6"/>
      <rect x="220" y="184" width="260" height="139" fill="none" stroke="#f8ce83" stroke-width="5" stroke-dasharray="9 3"/>
      <path d="M235 253L278 193 320 253 278 313ZM380 253L422 193 465 253 422 313Z" fill="#1e554f" stroke="#ffc278" stroke-width="5"/>
      <path d="M304 254L350 193 396 254 350 314Z" fill="#e1ae55" stroke="#fbe8b6" stroke-width="4"/>
      <path d="M233 493V404Q233 360 293 360H407Q467 360 467 404V493" fill="#215551"/>
      <path d="M245 487V405Q245 372 293 372H407Q455 372 455 405V487M252 409H448M350 373V415M270 378L310 413M430 378L390 413" fill="none" stroke="#d3ac62" stroke-width="4"/>
      <path d="M621 404Q661 467 582 460Q546 430 591 406" stroke="#468872" stroke-width="6" fill="none"/>
      <path d="M594 444Q539 455 552 387Q594 393 594 444Q635 372 649 425Q638 448 594 444" fill="#366958"/>
    </svg>`;
  for (const [id, [x, z, label, art]] of Object.entries(drawings)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.furnishing = id;
    button.style.left = x + '%';
    button.style.top = z + '%';
    button.innerHTML =
      '<svg fill="none" aria-hidden="true" viewBox="0 0 80 64">' + art + '</svg><span>' + label + '</span>';
    button.setAttribute('aria-label', 'Walk to ' + roomStop(id).title);
    button.onclick = () => enter('cottage', { ...roomStop(id), furnishing: id });
    grid.append(button);
  }
  const action = document.createElement('button');
  action.type = 'button';
  action.className = 'room-passage';
  grid.append(action);
  const marker = document.createElement('i');
  marker.setAttribute('aria-hidden', 'true');
  grid.append(marker);
  const lights = [];
  return (pose, people = []) => {
    const there = people.filter(({ room }) => room === 'cottage');
    while (lights.length < there.length) {
      lights.push(document.createElement('b'));
      marker.before(lights.at(-1));
    }
    lights.forEach((b, i) => {
      b.hidden = !there[i];
      if (b.hidden) return;
      b.style.left = 50 + there[i].x * 9.5 + '%';
      b.style.top = 52 + there[i].z * 11.87 + '%';
      b.style.setProperty('--light', there[i].light);
    });
    const inside = pose?.room === 'cottage';
    marker.hidden = !inside || Boolean(grid.closest('.still'));
    if (inside) {
      marker.style.left = 50 + pose.x * 9.5 + '%';
      marker.style.top = 52 + pose.z * 11.87 + '%';
      marker.style.transform = 'translate(-50%,-50%) rotate(' + pose.yaw + 'rad)';
    }
    action.textContent = inside ? 'Outside' : 'Go inside';
    action.onclick = () => (inside ? enter('patio', outsideStep) : enter('cottage', cottageStart));
  };
}
