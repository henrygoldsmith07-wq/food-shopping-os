import { sameIngredient } from './aliases.js';
import { shoppingNameKey } from './shopping-names.js';

export const namesMatch = (left, right, learnedAliases = {}) =>
  sameIngredient(left, right, learnedAliases) || shoppingNameKey(left) === shoppingNameKey(right);

const recentlyPurchased = (name, shops = [], today = '', recentDays = 3, learnedAliases = {}) => {
  if (!today) return null;
  const todayTime = new Date(`${today}T12:00:00`).getTime();
  return [...shops].reverse().flatMap((shop) => (shop.items || []).map((item) => ({ shop, item })))
    .find(({ shop, item }) => {
      if (!namesMatch(name, item.name, learnedAliases)) return false;
      const date = new Date(`${shop.date}T12:00:00`).getTime();
      const age = Math.round((todayTime - date) / 86400000);
      return Number.isFinite(age) && age >= 0 && age <= recentDays;
    }) || null;
};

/** Guard the list and the till against an accidental second purchase. */
export const duplicatePurchaseCheck = (item = {}, {
  list = [], shops = [], today = '', excludeId = null, recentDays = 3, learnedAliases = {},
} = {}) => {
  const exactOnList = (list || []).find((row) => row.id !== excludeId && namesMatch(item.name, row.name, learnedAliases)) || null;
  const recent = recentlyPurchased(item.name, shops, today, recentDays, learnedAliases);
  return {
    duplicate: Boolean(exactOnList),
    exactOnList,
    recentlyPurchased: recent ? { name: recent.item.name, date: recent.shop.date, store: recent.shop.store } : null,
    level: exactOnList ? 'blocked' : recent ? 'warning' : 'clear',
    message: exactOnList
      ? `Already on your list as “${exactOnList.name}”.`
      : recent
        ? `Bought ${recent.item.name} at ${recent.shop.store || 'your last shop'} on ${recent.shop.date}; check before buying it again.`
        : '',
  };
};
