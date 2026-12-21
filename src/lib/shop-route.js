export const SHOP_VIEWS = ['list', 'history', 'prices', 'budget'];

export const normalizeShopView = (value) => (SHOP_VIEWS.includes(value) ? value : 'list');

/** Read only the existing app shortcuts; Stores stays behind its tool check. */
export const readShopRoute = (search = '') => {
  const params = new URLSearchParams(search);
  const shortcut = params.get('shortcut');
  const tab = shortcut === 'plan' || shortcut === 'shop' ? shortcut : undefined;
  return {
    tab,
    shopView: tab === 'shop' ? normalizeShopView(params.get('view')) : 'list',
    clean: Boolean(tab),
  };
};
