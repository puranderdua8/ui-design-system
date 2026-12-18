// Placeholder restaurant details: replace with the real ones.
export const restaurant = {
  name: "Vesper",
  email: "reservations@example.com",
  phone: "+44 20 7946 0000",
  address: ["14 Lantern Row", "Old Town"],
};

/** Days as returned by Date#getDay: 0 is Sunday. */
export const closedDays = [0, 1];

export const sittings = ["18:00", "18:45", "19:30", "20:15", "21:00", "21:45"];

export const maxParty = 8;

type Dish = { name: string; detail: string; price?: string };
type Course = { title: string; dishes: Dish[] };

export const menus: { id: string; label: string; note: string; courses: Course[] }[] = [
  {
    id: "supper",
    label: "Supper",
    note: "Cooked over oak and fruit wood. Order as you please.",
    courses: [
      {
        title: "To begin",
        dishes: [
          { name: "Ember-baked bread", detail: "cultured butter, smoked salt", price: "6" },
          { name: "Charred leeks", detail: "hazelnut, brown butter, sherry", price: "11" },
          { name: "Cured trout", detail: "blood orange, fennel, dill oil", price: "14" },
          { name: "Venison tartare", detail: "juniper, pickled walnut", price: "15" },
        ],
      },
      {
        title: "From the fire",
        dishes: [
          { name: "Celeriac in hay", detail: "black garlic, aged cheese, chestnut", price: "22" },
          { name: "Hake on the bone", detail: "mussel butter, sea greens", price: "28" },
          { name: "Duck breast", detail: "burnt plum, bitter leaves", price: "31" },
          { name: "Short rib for two", detail: "bone marrow, pickled shallot", price: "58" },
        ],
      },
      {
        title: "To finish",
        dishes: [
          { name: "Burnt honey tart", detail: "crème fraîche", price: "10" },
          { name: "Dark chocolate", detail: "olive oil, sea salt, rye crumb", price: "11" },
          { name: "Three cheeses", detail: "quince, seeded crackers", price: "14" },
        ],
      },
    ],
  },
  {
    id: "tasting",
    label: "Tasting",
    note: "Five courses for the whole table, £68 a head. Wine pairing £42.",
    courses: [
      {
        title: "The evening",
        dishes: [
          { name: "First", detail: "ember-baked bread, smoked butter" },
          { name: "Second", detail: "cured trout, blood orange" },
          { name: "Third", detail: "celeriac in hay, chestnut" },
          { name: "Fourth", detail: "duck breast, burnt plum" },
          { name: "Fifth", detail: "burnt honey tart" },
        ],
      },
    ],
  },
  {
    id: "cellar",
    label: "Cellar",
    note: "A short list, changed with the season. Prices by the glass.",
    courses: [
      {
        title: "Wine",
        dishes: [
          { name: "Crémant de Limoux", detail: "sparkling, France", price: "11" },
          { name: "Albariño", detail: "white, Spain", price: "10" },
          { name: "Pinot Grigio ramato", detail: "amber, Italy", price: "12" },
          { name: "Nerello Mascalese", detail: "red, Sicily", price: "13" },
        ],
      },
      {
        title: "Without alcohol",
        dishes: [
          { name: "Smoked pear shrub", detail: "soda, thyme", price: "7" },
          { name: "Roasted barley tea", detail: "served warm", price: "5" },
        ],
      },
    ],
  },
];
