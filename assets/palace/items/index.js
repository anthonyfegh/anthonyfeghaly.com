import { makeMailbox, mailboxColors } from './mailbox.js';

import { makeForge, forgeColors } from './forge.js';
import { makeOlivioRug, dyes } from './olivio-rug.js';

export const items = [
  {
    id: 'mailbox',
    name: 'Mailbox',
    hoverLabel: 'Socials',
    menu: {
      appearance: 'postcard',
      links: [
        { name: 'GitHub', detail: '@anthonyfegh', stamp: 'GH', href: 'https://github.com/anthonyfegh' },
        { name: 'LinkedIn', detail: 'Anthony El Feghaly', stamp: 'in', href: 'https://www.linkedin.com/in/anthony-el-feghaly-897638295' }
      ]
    },
    room: 'Garden path',
    description: 'The red mailbox facing the road on the garden path holds postcards for GitHub and LinkedIn.',
    build: makeMailbox,
    palette: [
      ['Oxide red', mailboxColors.metal],
      ['Dark trim', mailboxColors.trim],
      ['Brass', mailboxColors.brass],
      ['Sage grey', mailboxColors.post]
    ],
    sheet: './previews/mailbox.webp'
  },
  {
    id: 'forge',
    name: 'IE Forge',
    room: 'Patio',
    description: 'Eight gold routes connect Madrid to IE entrepreneurs around the world.',
    menu: {
      description: 'A home for IE’s entrepreneurs, one city at a time.',
      links: [{ name: 'IE Forge', detail: 'iealumni.eu', href: 'https://iealumni.eu' }]
    },
    build: makeForge,
    palette: [['Midnight', forgeColors.ocean], ['Land', forgeColors.land], ['Routes', forgeColors.routes]],
    sheet: './previews/forge.webp'
  },
  {
    id: 'olivio',
    name: 'Olivio Labs',
    room: 'Patio',
    description: 'As you approach, the olive lifts out of the woven runner, then settles back into the wool at your feet.',
    menu: {
      description: 'Olivio spots changes in gym attendance and helps the team reach out.',
      links: [{ name: 'Olivio Labs', detail: 'oliviolabs.com', href: 'https://oliviolabs.com' }]
    },
    build: makeOlivioRug,
    inspectionPitch: 72,
    palette: [['Pine', dyes.pine], ['Olive', dyes.olive], ['Madder', dyes.madder], ['Flax', dyes.flax]],
    views: [
      { label: 'Oblique', yaw: 0, pitch: .98, zoom: 1.35, fitWidth: true },
      { label: 'Overhead', yaw: 0, pitch: 1.56, zoom: 1.25 },
      { label: 'Weave', yaw: 0, pitch: .83, zoom: 8.6 },
      { label: 'Fringe', yaw: 0, pitch: .60, zoom: 3.8, focusZ: .75 }
    ],
    sheet: './previews/olivio.webp'
  }
];

// The root identifies one item even when its model contains several meshes.
export function buildItem(item, material) {
  const root = item.build(material);
  root.userData.palaceItem = item.id;
  root.userData.hoverLabel = item.hoverLabel ?? item.name ?? item.id;
  root.userData.inspectionPitch = item.inspectionPitch;
  root.userData.itemMenu = item.menu ?? { description: item.description };
  return root;
}
