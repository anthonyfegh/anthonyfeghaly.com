import { makeMailbox, mailboxColors } from './mailbox.js';

export const items = [
  {
    id: 'mailbox',
    name: 'Mailbox',
    hoverLabel: 'Socials',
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
  }
];

// The root identifies one item even when its model contains several meshes.
export function buildItem(item, material) {
  const root = item.build(material);
  root.userData.palaceItem = item.id;
  root.userData.hoverLabel = item.hoverLabel ?? item.name ?? item.id;
  return root;
}
