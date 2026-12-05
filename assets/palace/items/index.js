import { makeMailbox, mailboxColors } from './mailbox.js';

import { makeForge, forgeColors } from './forge.js';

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
    room: 'Patio',
    description: 'The red mailbox at the patio gate holds postcards for GitHub and LinkedIn.',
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
  }
];

// The root identifies one item even when its model contains several meshes.
export function buildItem(item, material) {
  const root = item.build(material);
  root.userData.palaceItem = item.id;
  root.userData.hoverLabel = item.hoverLabel ?? item.name ?? item.id;
  root.userData.itemMenu = item.menu ?? { description: item.description };
  return root;
}
