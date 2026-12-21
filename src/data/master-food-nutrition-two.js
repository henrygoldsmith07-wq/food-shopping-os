/**
 * Part 2 of the per-item macro table for the master food expansion.
 *
 * Lives in its own file only because the repo caps source files at 500
 * lines; same convention as part one: [kcal, protein, carbs, fat, fibre],
 * UK style, carbohydrate excluding fibre.
 */

export const ITEM2 = {};

export const norm = (value) => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const item = (tuple, ...names) => names.forEach((name) => {
  ITEM2[norm(name)] = tuple;
});

/* ---------- baking ---------- */
item([364, 10, 75, 1.3, 2.7, 0, 1.4, 0.2], 'Plain flour', 'Self-raising flour', 'Strong bread flour');
item([340, 12, 60, 2.5, 10.7, 0, 1.7, 0.4], 'Wholemeal flour');
item([360, 4, 80, 1, 2.5, 0, 2, 0.2], 'Gluten-free flour');
item([590, 21, 10, 52, 10, 0, 4.6, 3.7], 'Almond flour');
item([400, 19, 26, 13, 36, 0, 7, 1.2], 'Coconut flour');
item([358, 0.3, 91, 0.1, 0.9, 0, 0, 0], 'Cornflour');
item([76, 0, 28.7, 0, 0, 0, 0, 0], 'Baking powder');
item([0, 0, 0, 0, 0], 'Bicarbonate of soda', 'Food colouring');
item([325, 40, 41, 7.6, 27, 0, 0, 1], 'Yeast');
item([112, 13, 13, 3, 8, 0, 0, 0.4], 'Fresh yeast');
item([400, 0, 100, 0, 0, 0, 100, 0], 'Granulated sugar', 'Golden caster sugar');
item([380, 0, 98, 0, 0, 0, 98, 0], 'Brown sugar', 'Dark brown sugar', 'Muscovado sugar');
item([398, 0, 99, 0, 0, 0, 99, 0], 'Demerara sugar');
item([326, 0, 81, 0, 0, 0, 81, 0], 'Golden syrup');
item([260, 0, 67, 0, 0, 0, 60, 0], 'Maple syrup');
item([304, 0.3, 82, 0, 0.2, 0, 82, 0], 'Honey');
item([290, 0, 74, 0, 0, 0, 74, 0], 'Treacle', 'Molasses');
item([382, 20, 13, 14, 33, 0, 1.9, 8.5], 'Cocoa powder');
item([520, 6, 38, 29, 7, 0, 24, 18], 'Dark chocolate');
item([535, 7.6, 59, 30, 3.4, 0, 56, 18.5], 'Milk chocolate');
item([539, 5.9, 59, 32, 0, 0, 59, 19.5], 'White chocolate');
item([500, 5, 55, 29, 3, 0, 46, 17.5], 'Chocolate chips');
item([660, 6.6, 7, 64, 16, 0, 6, 57], 'Desiccated coconut');
item([288, 0.1, 12.7, 0.1, 0, 27.7, 0.3, 0], 'Vanilla extract', 'Vanilla paste');
item([112, 0, 6, 0, 0, 14, 0, 0], 'Almond extract');
item([400, 0, 80, 8, 0, 0, 75, 5], 'Sprinkles');
item([415, 4.5, 74, 11, 1.5, 0, 65, 0.5], 'Marzipan');
item([395, 13, 72, 5, 4, 0, 3, 0.7], 'Breadcrumbs');
item([365, 10, 75, 3, 2, 0, 3, 0.5], 'Panko breadcrumbs');
item([335, 85, 0, 0, 0, 0, 0, 0], 'Gelatine');
item([306, 0.5, 81, 0, 0, 0, 0, 0], 'Agar agar');
item([190, 2.6, 3, 19, 0], 'Single cream');
item([449, 2.1, 2.6, 48, 0], 'Double cream');
item([393, 2.4, 3, 42, 0], 'Crème fraîche');
item([198, 2.4, 4, 19.3, 0], 'Sour cream');
item([330, 3, 6, 34, 0], 'Coconut cream');

/* ---------- snacks ---------- */
item([532, 6.5, 53, 32, 4], 'Prawn cocktail crisps');
item([401, 12, 63, 6, 14], 'Popcorn');
item([380, 10, 80, 3.5, 3], 'Pretzels');
item([387, 8, 81, 2.8, 4], 'Rice cakes', 'Corn cakes');
item([460, 9, 60, 20, 2.5], 'Crackers');
item([431, 11, 72, 12, 3], 'Breadsticks');
item([464, 14, 45, 29, 5], 'Trail mix');
item([350, 30, 35, 10, 6], 'Protein bars');
item([380, 6, 62, 12, 5], 'Cereal bars', 'Fruit bars');
item([470, 8, 60, 20, 5], 'Granola bars');
item([410, 33, 11, 26, 1], 'Beef jerky');
item([410, 6, 70, 12, 3], 'Rice crackers');
item([539, 6, 62, 30, 1.5], 'Prawn crackers');

/* ---------- desserts ---------- */
item([410, 5, 50, 20, 1.2], 'Victoria sponge', 'Lemon drizzle', 'Coffee cake');
item([420, 5, 52, 21, 1.5], 'Chocolate cake', 'Red velvet cake');
item([400, 5, 48, 20, 1.8], 'Carrot cake', 'Cupcake');
item([320, 6, 25, 21, 0.5], 'Cheesecake');
item([466, 6, 50, 28, 2], 'Brownie', 'Blondie');
item([380, 6, 50, 17, 1.5], 'Muffin', 'Blueberry muffin');
item([390, 6, 50, 18, 2], 'Chocolate muffin');
item([420, 5, 45, 24, 1.2], 'Doughnut');
item([400, 7, 50, 19, 1.5], 'Cinnamon roll');
item([250, 2, 33, 11, 1.8], 'Apple crumble', 'Fruit crumble');
item([420, 4, 55, 20, 1], 'Sticky toffee pudding');
item([130, 3.5, 20, 3.6, 0.3], 'Rice pudding');
item([300, 6, 40, 12, 1], 'Bread pudding');
item([250, 4, 30, 12, 0.5], 'Trifle', 'Eton mess', 'Mousse');
item([320, 3, 45, 14, 0.7], 'Pavlova');
item([380, 6, 30, 26, 0.5], 'Profiteroles');
item([320, 6, 30, 18, 0.6], 'Tiramisu');
item([260, 3, 20, 18, 0], 'Panna cotta');
item([330, 4, 26, 23, 0], 'Crème brûlée');
item([130, 3.3, 14, 5.4, 0], 'Custard');
item([62, 8, 8, 0, 0], 'Jelly');
item([216, 3.5, 25, 11.5, 0.7], 'Chocolate ice cream', 'Mint chocolate ice cream', 'Cookie dough ice cream', 'Salted caramel ice cream');
item([190, 3.5, 24, 9.5, 0.7], 'Strawberry ice cream', 'Neapolitan ice cream');
item([160, 4, 24, 6, 0], 'Gelato');
item([120, 0.3, 30, 0, 0.5], 'Sorbet');
item([130, 4, 22, 3, 0], 'Frozen yoghurt');
item([80, 0, 20, 0, 0], 'Ice lolly');
item([280, 4, 40, 12, 0.7], 'Ice cream sandwich');

/* ---------- drinks ---------- */
item([2, 0.3, 0, 0, 0], 'Black coffee', 'Americano');
item([9, 0.5, 0, 0, 0], 'Espresso');
item([55, 3, 5.5, 2, 0], 'Latte');
item([60, 3.4, 5.5, 2.8, 0], 'Flat white');
item([90, 4, 11, 3.5, 0], 'Mocha');
item([85, 3.5, 11, 2.8, 0.5], 'Hot chocolate');
item([1, 0, 0, 0, 0], 'Tea', 'Green tea', 'Peppermint tea', 'Chamomile tea', 'Earl Grey', 'English breakfast tea');
item([60, 2.5, 8, 2, 0.2], 'Chai');
item([0, 0, 0, 0, 0], 'Sparkling water');
item([2, 0, 0.5, 0, 0], 'Flavoured water');
item([46, 0.1, 10.9, 0.1, 0.2], 'Apple juice');
item([53, 0.4, 12.9, 0.1, 0.2], 'Pineapple juice');
item([46, 0.4, 11.3, 0.1, 0.1], 'Cranberry juice');
item([39, 0.5, 9.2, 0.1, 0.1], 'Grapefruit juice');
item([17, 0.8, 3.5, 0.1, 0.4], 'Tomato juice');
item([60, 1, 14, 0.3, 1], 'Smoothie');
item([112, 3.5, 18, 2.9, 0.3], 'Milkshake');
item([60, 2.5, 8, 2, 0], 'Iced coffee');
item([30, 0, 7.5, 0, 0], 'Iced tea');
item([0.4, 0, 0.1, 0, 0], 'Diet cola');
item([40, 0, 10.6, 0, 0], 'Lemonade', 'Orange fizzy drink');
item([38, 0, 9.5, 0, 0], 'Ginger ale', 'Root beer');
item([34, 0, 8.8, 0, 0], 'Tonic water');
item([45, 0, 11, 0, 0], 'Energy drinks');
item([27, 0, 6.8, 0, 0], 'Sports drinks');

/* ---------- preparation variants ---------- */
item([120, 22, 0, 2.6, 0], 'Chicken breast, raw', 'Chicken breast, skinless');
item([165, 31, 0, 3.6, 0], 'Chicken breast, cooked', 'Chicken breast, grilled');
item([175, 30, 0, 5, 0], 'Chicken breast, roasted');
item([240, 29, 0, 12, 0], 'Chicken breast, fried');
item([226, 27, 0, 12, 0], 'Chicken breast, with skin');
item([172, 20, 0, 10, 0], 'Beef mince, raw');
item([235, 27, 0, 13, 0], 'Beef mince, cooked');
item([190, 21, 0, 11, 0], 'Steak, raw');
item([250, 27, 0, 13, 0], 'Steak, grilled', 'Steak, fried');
item([77, 2, 17.2, 0.1, 2.2], 'Potato, raw');
item([86, 2, 20, 0.1, 1.8], 'Potato, boiled');
item([93, 2.5, 21, 0.1, 2.2], 'Potato, baked');
item([113, 2, 16, 4.4, 1.5], 'Potato, mashed');
item([190, 2.4, 26, 8, 2], 'Potato, roast');
item([150, 2.4, 21, 6, 2], 'Potato, air-fried');
item([210, 2.7, 28, 10, 2], 'Potato, fried');
item([358, 7, 78, 0.6, 1.3], 'White rice, dry', 'Basmati rice, dry');
item([130, 2.7, 28, 0.3, 0.4], 'White rice, cooked', 'Basmati rice, cooked');
item([363, 13, 72, 1.5, 3], 'Pasta, dry');
item([158, 6, 28, 0.9, 1.8], 'Pasta, cooked');
