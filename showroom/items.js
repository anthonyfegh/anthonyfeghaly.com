import { makeMailbox, mailboxColors } from '../assets/palace/items/mailbox.js';

export const items = [
  {
    id: 'mailbox',
    name: 'Mailbox',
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
