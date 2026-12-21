/**
 * Real macro profiles for the master food expansion.
 *
 * The expansion rows used to ship with zero macros (only micronutrients,
 * inherited from a basis food), so logging "Pear" or "Ribeye steak" from
 * them added nothing to the diary. This module gives every row an honest
 * per-100 g profile in the UK label convention: carbohydrate excludes
 * fibre, so energy ≈ 4·protein + 4·carbs + 9·fat (± the usual lab
 * variation). Each tuple is [kcal, protein, carbs, fat, fibre].
 *
 * Resolution order: an exact per-item value when one exists, otherwise the
 * family default (a representative everyday food of that family, the same
 * idea the micronutrient table already uses). Values are compiled from
 * published UK composition tables and shop labels, rounded; the estimate
 * is stated as such, never as a scraped label.
 */

const FAMILY_MACROS = {
  fruit: [52, 0.4, 11.6, 0.1, 2.4], // apple
  vegetable: [35, 2.4, 3.9, 0.4, 3.3], // broccoli
  meat: [165, 31, 0, 3.6, 0], // chicken breast, cooked
  fish: [105, 23, 0, 0.9, 0], // cod, cooked
  seafood: [99, 24, 0, 0.3, 0], // prawns
  dairy: [61, 3.5, 4.7, 3.3, 0], // natural yoghurt
  bread: [250, 10, 41, 3.4, 6.5], // wholemeal
  grain: [130, 2.7, 28, 0.3, 0.4], // white rice, cooked
  pulse: [121, 7.6, 17.4, 2.8, 4.8], // chickpeas, boiled
  nut: [579, 21, 8.6, 50, 10.9], // almonds
  seed: [584, 21, 11.4, 51, 8.6], // sunflower seeds
  sauce: [53, 8, 0.6, 0, 0], // soy sauce
  baking: [364, 10, 75, 1.3, 2.7], // plain flour
  snack: [536, 6.5, 53, 30, 4], // crisps
  dessert: [207, 3.5, 24, 11, 0.7], // vanilla ice cream
  drink: [45, 0.7, 10.4, 0.1, 0.1], // orange juice
  dish: [150, 9, 18, 5, 2],
};

/* Per-item profiles, keyed by a normalised name (lowercase, punctuation → space). */
import { ITEM2, norm } from './master-food-nutrition-two.js';

const ITEM = {};
const item = (tuple, ...names) => names.forEach((name) => {
  ITEM[norm(name)] = tuple;
});
Object.assign(ITEM, ITEM2);

/* ---------- fruit ---------- */
item([57, 0.4, 12, 0.1, 3.1], 'Pear');
item([45, 0.8, 9.2, 0.3, 1.8], 'Tangerine', 'Clementine', 'Satsuma');
item([33, 0.7, 7.3, 0.1, 1.6], 'Grapefruit');
item([29, 1.1, 6.5, 0.3, 2.8], 'Lemon');
item([30, 0.7, 7.7, 0.2, 2.8], 'Lime');
item([39, 0.9, 8.4, 0.3, 1.5], 'Peach');
item([44, 1.1, 9, 0.3, 1.7], 'Nectarine');
item([42, 0.8, 9.6, 0.3, 1.6], 'Plum');
item([38, 1.1, 8, 0.4, 2], 'Apricot');
item([63, 1.1, 13.3, 0.4, 2.1], 'Cherries');
item([69, 0.7, 15.6, 0.4, 0.9], 'Grapes');
item([61, 1.1, 12, 0.5, 3], 'Kiwi');
item([60, 0.8, 13.7, 0.4, 1.6], 'Mango');
item([50, 0.5, 11.8, 0.1, 1.4], 'Pineapple');
item([30, 0.6, 7, 0.2, 0.4], 'Watermelon');
item([34, 0.8, 7.4, 0.2, 0.9], 'Cantaloupe');
item([36, 0.5, 8.3, 0.1, 0.8], 'Honeydew melon');
item([43, 1.2, 5.4, 0.7, 5], 'Raspberry', 'Loganberry');
item([43, 1.4, 6.6, 0.5, 3.5], 'Blackberry', 'Boysenberry');
item([46, 0.4, 11.3, 0.9, 3.6], 'Cranberry');
item([44, 0.9, 7.7, 0.6, 4.3], 'Gooseberry');
item([56, 1.4, 9.6, 0.2, 4.3], 'Redcurrant', 'Whitecurrant');
item([62, 1.4, 9.5, 0.4, 4.3], 'Blackcurrant');
item([43, 1.4, 9.8, 0.4, 1.7], 'Mulberry');
item([43, 0.5, 8.1, 0.3, 1.8], 'Papaya');
item([97, 2.2, 12.6, 0.7, 10.4], 'Passion fruit');
item([83, 1.7, 13.7, 1.2, 4], 'Pomegranate');
item([68, 2.6, 8.9, 1, 5.4], 'Guava');
item([60, 1.2, 8, 0.4, 3], 'Dragon fruit');
item([66, 0.8, 15, 0.4, 1.3], 'Lychee');
item([82, 0.7, 17, 0.2, 0.9], 'Rambutan');
item([31, 1, 6.7, 0.3, 1.2], 'Star fruit');
item([70, 0.6, 14, 0.2, 3.6], 'Persimmon');
item([31, 1.8, 4.8, 0.4, 3.3], 'Tamarillo');
item([95, 1.7, 21, 0.6, 1.5], 'Jackfruit');
item([147, 1.5, 27, 5.3, 3.8], 'Durian');
item([73, 0.4, 12, 0.6, 5.1], 'Mangosteen');
item([103, 1.1, 22, 0.2, 2.4], 'Breadfruit');
item([66, 1, 11, 0.3, 3.3], 'Soursop');
item([44, 1.8, 7.6, 1.3, 1.2], 'Kiwano');
item([354, 3.3, 6.2, 33, 9], 'Coconut');
item([282, 2.5, 64, 0.4, 7], 'Dates', 'Dried dates');
item([74, 0.8, 16.3, 0.3, 2.9], 'Figs');
item([299, 3.1, 65, 0.5, 3.7], 'Raisins');
item([321, 2.4, 72, 0.4, 2.6], 'Sultanas');
item([299, 5.6, 64, 0.5, 7], 'Currants');
item([241, 3.4, 46, 0.5, 7.3], 'Dried apricots');
item([319, 2.5, 75, 1.2, 5], 'Dried mango');
item([350, 1.5, 78, 0.5, 5], 'Dried pineapple');
item([346, 3.9, 76, 1.8, 7.7], 'Dried banana');
item([243, 1.3, 57, 0.3, 8.7], 'Dried apple');
item([308, 0.2, 75, 1.4, 5.3], 'Dried cranberries');
item([249, 3.3, 53, 0.9, 9.8], 'Dried figs');
item([240, 2.2, 51, 0.4, 7.1], 'Prunes');
item([325, 2, 75, 0.4, 5.3], 'Dried cherries');
item([317, 2.8, 68, 1.2, 7.5], 'Dried blueberries');
item([280, 2.5, 63, 0.7, 6.5], 'Mixed dried fruit');

/* ---------- vegetables ---------- */
item([75, 1.2, 13, 0.5, 4.9], 'Parsnip');
item([38, 1, 8.2, 0.4, 2.5], 'Swede');
item([22, 0.7, 5.1, 0.1, 2], 'Turnip');
item([16, 0.7, 2, 0.1, 1.6], 'Radish');
item([42, 1.5, 6.2, 0.3, 1.8], 'Celeriac');
item([73, 2, 14, 0.1, 1.6], 'Jerusalem artichoke');
item([116, 1.5, 26, 0.2, 4.1], 'Yams');
item([160, 1.4, 35, 0.3, 1.8], 'Cassava');
item([112, 1.5, 24, 0.2, 4.1], 'Taro');
item([72, 2.5, 13, 0.1, 3.2], 'Shallot');
item([30, 2.5, 3.5, 0.4, 2.5], 'Wild garlic');
item([27, 1.8, 3, 0.3, 2.5], 'Savoy cabbage', 'Pointed cabbage');
item([43, 3, 3.5, 0.9, 4], 'Cavolo nero');
item([43, 3.5, 3.3, 0.8, 3.8], 'Brussels sprouts');
item([13, 1.5, 1.2, 0.2, 1], 'Pak choi');
item([16, 1.2, 2.2, 0.2, 1], 'Chinese cabbage');
item([27, 1.7, 5.2, 0.1, 1.8], 'Kohlrabi');
item([11, 2.3, 0.4, 0.1, 0.5], 'Watercress');
item([31, 1, 5.6, 0.3, 2.4], 'Red pepper', 'Orange pepper');
item([20, 0.9, 4.2, 0.2, 1.7], 'Green pepper');
item([27, 1, 5, 0.2, 2.1], 'Yellow pepper');
item([25, 0.9, 5, 0.2, 2], 'Romano pepper', 'Padron pepper');
item([29, 0.9, 4.7, 0.4, 2.8], 'Jalapeño', 'Serrano pepper');
item([39, 1.3, 6, 0.6, 3], 'Habanero', 'Scotch bonnet');
item([318, 13, 46, 8.7, 27.8], 'Cayenne pepper');
item([40, 1.6, 7, 0.6, 3.4], 'Birds eye chilli');
item([18, 0.9, 2.9, 0.2, 1.2], 'Cherry tomatoes', 'Plum tomatoes');
item([15, 0.9, 2.6, 0.2, 1.2], 'Beef tomatoes');
item([31, 1.2, 4.2, 0.2, 3.1], 'Fennel');
item([47, 3.3, 5.1, 0.2, 5.4], 'Artichoke');
item([31, 1.8, 5, 0.2, 2.6], 'Runner beans');
item([42, 3, 5.3, 0.2, 2.6], 'Mange tout');
item([42, 2.8, 6, 0.2, 2.6], 'Sugar snap peas');
item([45, 1, 10, 0.1, 2], 'Butternut squash');
item([26, 1, 5, 0.1, 1.5], 'Pumpkin');
item([31, 1, 6.6, 0.3, 1.5], 'Spaghetti squash');
item([40, 0.9, 9.6, 0.1, 2.1], 'Acorn squash');
item([19, 1.8, 2.1, 0.2, 1.6], 'Swiss chard');
item([14, 0.9, 2.2, 0.1, 1.2], 'Iceberg lettuce');
item([17, 1.2, 2.1, 0.3, 1.8], 'Cos lettuce', 'Little gem');
item([25, 2.6, 2.1, 0.7, 1.6], 'Rocket');
item([17, 1.3, 2.3, 0.2, 1.8], 'Endive', 'Chicory');
item([22, 2, 2.4, 0.4, 2], 'Sorrel');

/* ---------- meat (cooked values) ---------- */
item([210, 26, 0, 11, 0], 'Beef fillet', 'Rump steak', 'Flat iron steak');
item([291, 24, 0, 22, 0], 'Ribeye steak');
item([265, 25, 0, 18, 0], 'Striploin steak', 'T-bone steak', 'Porterhouse steak');
item([250, 26, 0, 15, 0], 'Bavette', 'Skirt steak');
item([240, 26, 0, 14, 0], 'Flank steak', 'Hanger steak');
item([190, 29, 0, 7, 0], 'Topside', 'Silverside');
item([290, 25, 0, 21, 0], 'Brisket');
item([260, 26, 0, 17, 0], 'Chuck', 'Oxtail');
item([240, 28, 0, 13, 0], 'Shin');
item([280, 24, 0, 20, 0], 'Beef cheek');
item([320, 22, 0, 26, 0], 'Beef short ribs', 'Beef ribs');
item([230, 26, 0, 13, 0], 'Beef roasting joint');
item([235, 27, 0, 13, 0], 'Beef mince 10%');
item([275, 25, 0, 19, 0], 'Beef mince 20%');
item([250, 26, 0, 15, 0], 'Beef burgers');
item([240, 24, 0, 15, 0], 'Beef meatballs');
item([270, 17, 0, 21, 0], 'Beef sausages');
item([260, 24, 0, 17, 0], 'Beef kofta', 'Beef kebabs');
item([213, 26, 0, 12, 0], 'Corned beef');
item([146, 21, 1, 6, 0], 'Pastrami');
item([210, 28, 0, 10, 0], 'Roast beef');
item([410, 33, 11, 26, 1], 'Beef jerky');
item([239, 27, 0, 14, 0], 'Pork loin', 'Pork leg', 'Pork chops', 'Pork steaks');
item([190, 27, 0, 9, 0], 'Pork tenderloin', 'Pork fillet');
item([290, 25, 0, 21, 0], 'Pork shoulder', 'Pork mince');
item([518, 21, 0, 49, 0], 'Pork belly');
item([350, 22, 0, 28, 0], 'Pork ribs');
item([297, 14, 2, 25, 0], 'Pork sausage', 'Cumberland sausage', 'Lincolnshire sausage', 'Chipolatas', 'Toulouse sausage');
item([455, 24, 2, 38, 0], 'Chorizo');
item([504, 22, 4, 44, 0], 'Pepperoni');
item([380, 22, 2, 31, 0], 'Salami');
item([195, 28, 0, 9, 0], 'Prosciutto');
item([213, 30, 0, 12, 0], 'Parma ham');
item([241, 30, 0, 13, 0], 'Serrano ham');
item([145, 21, 1.5, 6, 0], 'Ham');
item([215, 26, 0, 11, 0], 'Gammon');
item([244, 27, 0, 13, 0], 'Bacon', 'Bacon medallions');
item([503, 21, 0, 50, 0], 'Streaky bacon');
item([440, 22, 0, 39, 0], 'Pancetta');
item([250, 26, 0, 15, 0], 'Pulled pork');
item([290, 24, 0, 20, 0], 'Pork schnitzel');
item([240, 18, 3, 17, 0], 'Pork meatballs');
item([390, 12, 27, 25, 1], 'Pork pies');
item([135, 30, 0, 1.7, 0], 'Turkey breast', 'Turkey steaks');
item([180, 27, 0, 8, 0], 'Turkey thigh', 'Turkey burgers');
item([170, 27, 0, 6, 0], 'Turkey mince');
item([220, 17, 0, 16, 0], 'Turkey sausages');
item([200, 25, 0, 10, 0], 'Turkey meatballs');
item([150, 22, 0, 6, 0], 'Turkey bacon', 'Turkey ham', 'Turkey slices');
item([150, 29, 0, 4, 0], 'Roast turkey', 'Turkey crown');
item([278, 28, 0, 17, 0], 'Lamb leg', 'Lamb shoulder');
item([300, 26, 0, 21, 0], 'Lamb neck', 'Lamb loin', 'Lamb chops', 'Lamb steaks');
item([290, 25, 0, 21, 0], 'Lamb mince', 'Lamb kofta', 'Lamb burgers');
item([280, 26, 0, 18, 0], 'Lamb kebab', 'Lamb ribs');
item([320, 25, 0, 24, 0], 'Lamb rack', 'Roast lamb');
item([250, 24, 0, 15, 0], 'Duck breast', 'Duck leg', 'Duck mince');
item([330, 19, 0, 28, 0], 'Whole duck');
item([320, 27, 0, 22, 0], 'Goose');
item([180, 30, 0, 6, 0], 'Venison steak');
item([190, 28, 0, 8, 0], 'Venison mince');
item([250, 20, 0, 18, 0], 'Venison sausages');
item([190, 33, 0, 5, 0], 'Rabbit');
item([220, 30, 0, 10, 0], 'Pheasant');
item([230, 29, 0, 12, 0], 'Partridge');
item([200, 28, 0, 9, 0], 'Wild boar');
item([176, 28, 0, 6, 0], 'Ostrich');
item([170, 27, 0, 7, 0], 'Goat meat');

/* ---------- fish ---------- */
item([105, 23, 0, 0.9, 0], 'Cod');
item([116, 24, 0, 1, 0], 'Haddock', 'Pollock', 'Coley', 'Hake');
item([130, 24, 0, 3, 0], 'Plaice', 'Sole', 'Turbot', 'Brill');
item([140, 26, 0, 3, 0], 'Halibut');
item([90, 17, 0, 2, 0], 'Monkfish');
item([105, 20, 0, 2, 0], 'John Dory', 'Skate');
item([145, 24, 0, 5, 0], 'Sea bass', 'Sea bream');
item([135, 23, 0, 4.5, 0], 'Red mullet');
item([208, 20, 0, 13, 0], 'Salmon');
item([190, 21, 0, 11, 0], 'Trout', 'Sea trout');
item([262, 24, 0, 18, 0], 'Mackerel');
item([208, 25, 0, 11, 0], 'Sardines', 'Pilchards');
item([230, 23, 0, 14, 0], 'Herring');
item([210, 29, 0, 9, 0], 'Anchovies');
item([180, 21, 0, 10, 0], 'Sprats');
item([145, 30, 0, 1, 0], 'Fresh tuna', 'Tuna steak');
item([116, 26, 0, 1, 0], 'Tinned tuna in spring water', 'Tinned tuna in brine');
item([198, 26, 0, 10, 0], 'Tinned tuna in oil');
item([172, 29, 0, 6, 0], 'Swordfish');
item([185, 26, 0, 7, 0], 'Marlin');
item([280, 24, 0, 20, 0], 'Eel');
item([116, 24, 0, 1, 0], 'Smoked haddock');
item([294, 22, 0, 24, 0], 'Smoked mackerel');
item([180, 22, 0, 10, 0], 'Smoked salmon');
item([220, 23, 0, 14, 0], 'Kippers');
item([140, 20, 0, 5, 0], 'Fish pie mix');

/* ---------- seafood ---------- */
item([99, 24, 0, 0.3, 0], 'Prawns', 'King prawns', 'Tiger prawns', 'Cold-water prawns');
item([88, 20, 0, 0.4, 0], 'Langoustines');
item([90, 20, 0, 0.4, 0], 'Crayfish');
item([89, 19, 0, 0.9, 0], 'Lobster');
item([97, 19, 0, 1.5, 0], 'Crab', 'White crab meat');
item([131, 14, 0, 6, 0], 'Brown crab meat');
item([91, 21, 0, 0.8, 0], 'Scallops');
item([150, 21, 0, 6, 0], 'Mussels');
item([68, 7, 3.9, 2.5, 0], 'Oysters');
item([48, 8.6, 4.2, 0.6, 0], 'Cockles');
item([92, 19, 3, 0.7, 0], 'Whelks');
item([86, 14.7, 2, 1, 0], 'Clams');
item([92, 16, 3, 1, 0], 'Squid');
item([164, 30, 0, 2, 0], 'Octopus');
item([175, 32, 1, 2, 0], 'Cuttlefish');

/* ---------- dairy ---------- */
item([61, 3.2, 4.8, 3.6, 0], 'Whole milk', 'UHT milk', 'Organic milk');
item([50, 3.6, 4.8, 1.8, 0], 'Semi-skimmed milk');
item([34, 3.5, 5, 0.1, 0], 'Skimmed milk');
item([48, 3.5, 4.9, 1.6, 0], 'Lactose-free milk');
item([78, 3.8, 4.7, 5.6, 0], 'Jersey milk');
item([69, 3.6, 4.5, 4.1, 0], 'Goat milk');
item([108, 5.6, 6.3, 7, 0], 'Sheep milk');
item([39, 3.3, 2, 1.8, 0.4], 'Soy milk');
item([24, 1.1, 2.5, 1.2, 0.3], 'Almond milk');
item([45, 1, 6.6, 1.5, 0.8], 'Oat drink');
item([20, 0.2, 1.5, 1.8, 0], 'Coconut milk drink');
item([25, 1, 2.5, 1.3, 0.3], 'Cashew milk', 'Macadamia milk');
item([30, 1, 2.8, 1.5, 0.3], 'Hazelnut milk');
item([39, 3, 2, 1.6, 0.5], 'Pea milk');
item([47, 0.3, 9.7, 1, 0.3], 'Rice milk');
item([28, 1.1, 2.3, 1.5, 0.4], 'Hemp milk');
item([416, 25, 0.1, 35, 0], 'Mature cheddar', 'Grated cheese');
item([407, 23, 0.1, 34, 0], 'Double Gloucester');
item([375, 23, 0.1, 31, 0], 'Cheshire', 'Lancashire', 'Caerphilly', 'Cornish Yarg');
item([410, 23, 0.1, 35, 0], 'Stilton');
item([291, 20, 0.5, 23, 0], 'Camembert');
item([330, 25, 1.9, 25, 0], 'Halloumi');
item([280, 16, 2, 23, 0], 'Burrata');
item([440, 26, 0, 36, 0], 'Pecorino');
item([356, 21, 1, 29, 0], 'Gorgonzola');
item([369, 21, 1, 31, 0], 'Roquefort');
item([379, 28, 0, 28, 0], 'Emmental');
item([413, 30, 0, 32, 0], 'Gruyère');
item([356, 25, 0, 27, 0], 'Gouda');
item([328, 25, 0, 25, 0], 'Edam');
item([384, 25, 0, 32, 0], 'Manchego');
item([411, 27, 0, 34, 0], 'Comté');
item([345, 24, 0, 27, 0], 'Raclette');
item([98, 11, 3.4, 4.3, 0], 'Cottage cheese');
item([285, 24, 2, 22, 0], 'String cheese');
item([300, 18, 2, 24, 0], 'Cheese slices');
item([61, 3.5, 4.7, 3.3, 0], 'Natural yoghurt');
item([73, 9, 3.8, 2, 0], 'Greek yoghurt 2%');
item([96, 9, 3.8, 5, 0], 'Greek yoghurt 5%');
item([95, 3.8, 15, 2.7, 0], 'Fruit yoghurt', 'Strawberry yoghurt', 'Raspberry yoghurt');
item([100, 4, 15, 3, 0], 'Vanilla yoghurt');
item([43, 3.8, 5.8, 1.4, 0.5], 'Soy yoghurt');
item([50, 3.5, 8, 1.5, 0.5], 'Almond yoghurt');
item([75, 10, 6, 1, 0], 'Protein yoghurt');
item([90, 3.5, 14, 2, 0], 'Drinking yoghurt');

/* ---------- bread ---------- */
item([247, 10, 41, 3.4, 6.5], 'Brown bread', 'Multigrain bread', 'Granary bread');
item([270, 10, 50, 2.5, 2.5], 'Tiger bread', 'Bloomer', 'Farmhouse loaf');
item([274, 9, 52, 2, 2.3], 'French stick', 'Baguette');
item([285, 9, 51, 3.5, 2.3], 'Milk bread');
item([270, 8, 48, 4, 2.9], 'Soda bread');
item([257, 10, 50, 1.5, 2.4], 'Bagel');
item([297, 9, 49, 7, 2.8], 'Wrap', 'Wholemeal tortilla');
item([218, 5.7, 44, 2.9, 6.3], 'Corn tortilla');
item([270, 9, 48, 6, 2.5], 'Flatbread', 'Chapati', 'Roti');
item([370, 10, 45, 16, 2.4], 'Garlic bread');

/* ---------- grains (cooked unless stated) ---------- */
item([130, 2.7, 28, 0.3, 0.4], 'White rice', 'Basmati rice', 'Jasmine rice', 'Long-grain rice', 'Short-grain rice', 'Sushi rice', 'Arborio rice', 'Risotto rice', 'Sticky rice', 'Microwave rice');
item([123, 2.7, 26, 1, 1.8], 'Brown rice');
item([101, 4, 14.6, 0.4, 1.8], 'Wild rice');
item([110, 4, 23, 0.9, 2], 'Black rice', 'Red rice');
item([150, 3.2, 29, 2.4, 0.5], 'Coconut rice');
item([170, 4, 30, 3.5, 1], 'Pilau rice');
item([180, 5, 26, 6, 1], 'Egg fried rice');
item([158, 6, 28, 0.9, 1.8], 'Linguine', 'Fettuccine', 'Tagliatelle', 'Penne', 'Fusilli', 'Farfalle', 'Rigatoni', 'Macaroni', 'Conchiglie', 'Orecchiette', 'Bucatini', 'Pappardelle', 'Orzo', 'Vermicelli', 'Somen');
item([355, 12, 71, 1.8, 3], 'Lasagne sheets', 'Cannelloni');
item([200, 8, 27, 6, 1.5], 'Ravioli');
item([210, 9, 28, 7, 1.5], 'Tortellini');
item([160, 3, 32, 0.5, 1], 'Gnocchi');
item([149, 6, 27, 1.5, 3.2], 'Wholewheat pasta');
item([138, 2, 30, 1.3, 1.1], 'Gluten-free pasta');
item([175, 11, 27, 3, 4.5], 'Chickpea pasta');
item([170, 10, 26, 3, 4], 'Lentil pasta');
item([138, 4.5, 25, 1.5, 1.2], 'Egg noodles');
item([109, 1.2, 24, 0.2, 0.9], 'Rice noodles', 'Glass noodles');
item([120, 3.5, 24, 0.3, 1.2], 'Udon');
item([99, 5, 20, 0.2, 1.5], 'Soba');
item([150, 4, 26, 3, 1.3], 'Ramen noodles', 'Hokkien noodles');
item([448, 9, 62, 18, 2.5], 'Instant noodles');
item([180, 5, 26, 6, 1.3], 'Chow mein noodles');
item([290, 6, 35, 12, 1.5], 'Pad Thai noodles');
item([383, 13, 60, 8, 9], 'Oats', 'Rolled oats');
item([375, 13, 60, 7.5, 9], 'Steel-cut oats');
item([246, 17, 50, 7, 15.4], 'Oat bran');
item([327, 12, 61, 2.5, 12], 'Wheat');
item([83, 3, 14, 0.2, 4.5], 'Bulgur wheat');
item([112, 3.8, 21, 0.2, 1.4], 'Couscous');
item([123, 2.3, 22, 0.4, 3.8], 'Pearl barley', 'Barley');
item([120, 4.4, 17.6, 1.9, 2.8], 'Quinoa');
item([92, 3.4, 17, 0.6, 2.7], 'Buckwheat');
item([119, 3.5, 23, 1, 1.3], 'Millet');
item([75, 1.7, 15, 0.3, 1], 'Polenta');
item([362, 8.5, 76, 2.7, 3.9], 'Cornmeal');
item([338, 10, 60, 1.7, 14], 'Rye');
item([127, 5.5, 24, 1.1, 3.9], 'Spelt');
item([120, 4, 25, 0.8, 4.5], 'Freekeh');
item([102, 3.8, 19, 1.6, 2.1], 'Amaranth');
item([101, 3.9, 20, 0.6, 2], 'Teff');

/* ---------- pulses (boiled) ---------- */
item([127, 9, 12.7, 0.5, 6.4], 'Kidney beans');
item([132, 8.9, 15.2, 0.5, 8.7], 'Black beans');
item([127, 9.7, 17.2, 0.5, 6.3], 'Cannellini beans');
item([117, 7, 15, 0.6, 5.4], 'Butter beans');
item([123, 8, 16, 0.5, 5.7], 'Borlotti beans');
item([143, 9, 22, 0.6, 9], 'Pinto beans');
item([140, 9.7, 23.7, 0.7, 6.3], 'Haricot beans', 'Navy beans');
item([116, 7.7, 20, 0.5, 6.7], 'Black-eyed beans');
item([128, 7.5, 21.5, 0.1, 7.3], 'Adzuki beans');
item([105, 7.6, 14.2, 0.4, 6.4], 'Mung beans');
item([172, 18, 5.4, 9, 6], 'Soybeans');
item([121, 7.6, 17.4, 2.8, 4.8], 'Chickpeas');
item([116, 9, 15.6, 0.4, 7.9], 'Green lentils', 'Red lentils', 'Brown lentils', 'Puy lentils', 'Black lentils');
item([118, 8.2, 19.5, 0.4, 8.3], 'Split peas', 'Yellow split peas', 'Green split peas');

/* ---------- nuts ---------- */
item([553, 18, 30, 44, 3.3], 'Cashews');
item([654, 15, 7, 65, 6.7], 'Walnuts');
item([691, 9, 10.5, 72, 9.6], 'Pecans');
item([560, 20, 16, 45, 10.6], 'Pistachios');
item([628, 15, 11, 61, 9.7], 'Hazelnuts');
item([656, 14, 10, 66, 7.5], 'Brazil nuts');
item([718, 8, 9, 76, 8.6], 'Macadamia nuts');
item([567, 26, 9, 49, 8.5], 'Peanuts');
item([673, 14, 9, 68, 3.7], 'Pine nuts');
item([213, 2.4, 38, 2.2, 5.1], 'Chestnuts');
item([607, 19, 12, 54, 8], 'Mixed nuts');
item([598, 25, 20, 50, 6], 'Peanut butter', 'Almond butter', 'Cashew butter');
item([539, 6, 61, 30, 2.5], 'Hazelnut spread');
item([590, 20, 16, 47, 9], 'Pistachio butter');
item([595, 17, 11, 54, 9.3], 'Tahini');

/* ---------- seeds ---------- */
item([486, 17, 9.6, 31, 34], 'Chia seeds');
item([534, 18, 8, 42, 27], 'Flax seeds', 'Linseeds');
item([559, 30, 5, 49, 6], 'Pumpkin seeds');
item([584, 21, 11.4, 51, 8.6], 'Sunflower seeds');
item([573, 18, 11, 50, 11.8], 'Sesame seeds');
item([553, 32, 4, 49, 4], 'Hemp seeds');
item([525, 18, 13, 41, 19], 'Poppy seeds');
item([375, 18, 40, 22, 11], 'Nigella seeds');
item([345, 20, 41, 15, 39], 'Fennel seeds');
item([508, 26, 28, 36, 12], 'Mustard seeds');
item([375, 18, 44, 22, 10.5], 'Cumin seeds');

/* ---------- sauces ---------- */
item([99, 1.2, 22.3, 0.1, 0.2, 0, 22.5], 'Tomato ketchup');
item([721, 1, 0.6, 80, 0], 'Mayonnaise');
item([380, 0.9, 6, 41, 0], 'Light mayonnaise');
item([680, 1, 2, 74, 0], 'Garlic mayonnaise');
item([172, 0.6, 38, 0.6, 0.3, 0, 30], 'BBQ sauce');
item([152, 1, 35, 0.5, 0.4, 0, 17], 'Brown sauce');
item([66, 4, 4, 3.6, 2.6], 'Mustard', 'Dijon mustard');
item([92, 6, 4, 6, 3], 'English mustard');
item([340, 1, 20, 28, 0.2, 0, 18], 'Honey mustard');
item([216, 0.7, 50, 0.3, 0.4, 0, 42], 'Sweet chilli sauce');
item([100, 1.5, 20, 1, 1, 0, 14], 'Chilli sauce', 'Sambal');
item([93, 1.7, 16, 1.8, 2.5, 0, 10], 'Sriracha');
item([11, 0.5, 2, 0.3, 0.4], 'Hot sauce');
item([480, 1, 4, 52, 0.2], 'Garlic sauce');
item([600, 1, 15, 60, 0.1, 0, 12], 'Burger sauce');
item([380, 0.8, 12, 36, 0.1, 0, 7], 'Thousand Island dressing');
item([480, 1.5, 3, 51, 0.1], 'Caesar dressing');
item([430, 1, 7, 45, 0.1], 'Ranch dressing');
item([480, 2, 3, 50, 0.1], 'Blue cheese dressing');
item([600, 17, 8, 55, 3], 'Tahini sauce');
item([380, 1, 8, 38, 0.1, 0, 5], 'Tartar sauce');
item([178, 0.5, 40, 0.3, 0.5, 0, 37], 'Mint sauce');
item([82, 1, 12, 3, 0.7, 0, 7], 'Horseradish sauce');
item([244, 0.2, 60, 0.1, 0.8, 0, 52], 'Cranberry sauce');
item([68, 0.2, 17, 0.1, 1.1, 0, 19], 'Apple sauce');
item([120, 1, 15, 6, 0.4], 'Curry sauce');
item([320, 10, 12, 26, 1.5, 0, 6], 'Satay sauce');
item([254, 1.4, 58, 0.8, 0.9, 0, 25], 'Hoisin sauce');
item([51, 1.6, 11, 0.2, 0.1, 0, 10], 'Oyster sauce');
item([89, 5.9, 15, 0.02, 0.3, 0, 11], 'Teriyaki sauce');
item([54, 8, 4.9, 0.6, 0.2], 'Dark soy sauce', 'Light soy sauce');
item([35, 5, 0.7, 0, 0], 'Fish sauce');
item([34, 1.7, 5.4, 0.3, 1.1], 'Passata');
item([82, 4.3, 12.7, 0.5, 2.5], 'Tomato purée', 'Tomato paste');
item([213, 5, 42, 3, 8], 'Sun-dried tomatoes');
item([32, 1.2, 5.6, 0.3, 1.3], 'Tomato salsa');
item([60, 1.6, 8, 2.4, 1.2], 'Arrabbiata sauce');
item([54, 1.5, 8, 1.6, 1.2], 'Napolitana sauce', 'Pasta sauce');
item([110, 2, 8, 8, 2.5], 'Harissa');
item([250, 6, 40, 6, 2.5, 0, 30], 'Gochujang');
item([282, 13, 46, 8.7, 27.8], 'Gochugaru');
item([199, 12, 26, 6, 5.4], 'Miso paste');
item([145, 8, 22, 4, 5], 'Wasabi');
item([60, 2, 9, 2, 1.8], 'Kimchi paste');
item([110, 2.5, 10, 6, 2], 'Thai red curry paste', 'Thai green curry paste', 'Tikka paste', 'Vindaloo paste');
item([150, 3, 12, 9, 2], 'Massaman paste', 'Rogan josh paste');
item([120, 2.5, 10, 7, 2], 'Chipotle paste');
item([180, 4, 16, 10, 2.5], 'Mole');
item([466, 3.5, 6, 48, 2], 'Pesto');
item([300, 2, 6, 30, 2.5], 'Tapenade');

const SUGAR_SHARE = { fruit: 0.85, vegetable: 0.4, dairy: 0.45, dessert: 0.55, drink: 0.85, baking: 0.75, sauce: 0.3, snack: 0.05 };
const SATFAT_SHARE = { dairy: 0.62, dessert: 0.6, baking: 0.6, meat: 0.4, sauce: 0.15, fish: 0.3, seafood: 0.2, drink: 0.55 };
const round1 = (value) => Math.round(value * 10) / 10;

/** Macro profile for a master row: per-item when known, family default otherwise.
 * A tuple may override the family share estimates: [kcal, protein, carbs, fat,
 * fibre, alcohol?, sugar?, satFat?] — grams per 100 g. */
export function macrosFor(family, name) {
  const [kcal, protein, carbs, fat, fibre, alcohol = 0, sugarOverride, satFatOverride] = ITEM[norm(name)] || FAMILY_MACROS[family] || [150, 5, 15, 5, 2];
  return {
    kcal,
    protein,
    carbs,
    fat,
    fibre,
    sugar: sugarOverride ?? round1(carbs * (SUGAR_SHARE[family] ?? 0.03)),
    satFat: satFatOverride ?? round1(fat * (SATFAT_SHARE[family] ?? 0.35)),
    alcohol,
  };
}
