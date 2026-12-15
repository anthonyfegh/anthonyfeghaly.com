import { items } from './items/index.js';
import { itemInspection } from './item-inspect.js';
import { listening } from './listening.js';

// Reuse both the writing and the leave-site confirmation. No renderer or
// shadow meshes are necessary to read the labels on the paper map.
export function stillItems(stage, openCatalog) {
  const panel = itemInspection(stage, null, () => {});
  return {
    reset: panel.reset,
    open(id) {
      const item = items.find((entry) => entry.id === id);
      if (!item) return;
      const model = { openCatalog, userData: { itemLabel: item.itemLabel, itemMenu: item.menu } };
      if (id === 'gramophone') {
        const deck = { userData: {}, playing() {} };
        const feed = listening(deck, () => {});
        model.userData.itemMenu = {
          appearance: 'music',
          subscribe(contents, render) {
            const stop = deck.userData.itemMenu.subscribe(contents, render);
            feed.show(true);
            return () => {
              stop();
              feed.show(false);
            };
          }
        };
      }
      panel.open(model, stage.parentElement.querySelector('.grounds-map summary'));
    }
  };
}
