// All the studio's details live here. Everything below is placeholder: replace it before publishing.
export const studio = {
  name: "Kiln & Kettle",
  tagline: "A small ceramics studio making everyday pots and teaching people to make their own.",
  email: "hello@example.com",
  phone: "01632 960482",
  phoneHref: "tel:+441632960482",
  address: ["12 Potter's Yard", "Exampletown", "EX1 2AB"],
};

export const wares = [
  { shape: "mug", name: "Mugs and cups", text: "Wheel-thrown stoneware with a handle shaped to sit comfortably in your hand.", price: "from £24" },
  { shape: "bowl", name: "Bowls and tableware", text: "Cereal bowls, pasta bowls and plates, in quiet glazes.", price: "from £28" },
  { shape: "vase", name: "Vases and jugs", text: "One-off pieces, from bud vases to generous water jugs.", price: "from £40" },
] as const;

export const classes = [
  { name: "Taster session", length: "2 hours, one-off", price: "£45", text: "Try the wheel and make two small pots. We glaze and fire them for you." },
  { name: "Six-week wheel course", length: "6 evenings, 2½ hours each", price: "£210", text: "Centring, throwing, trimming and glazing, for beginners and returners." },
  { name: "Hand-building", length: "Saturday mornings, 3 hours", price: "£55", text: "Pinch, coil and slab techniques. No wheel and no experience needed." },
];

export const hours = [
  { day: "Monday", time: "Closed" },
  { day: "Tuesday", time: "10:00 – 17:00" },
  { day: "Wednesday", time: "10:00 – 17:00" },
  { day: "Thursday", time: "10:00 – 20:00" },
  { day: "Friday", time: "10:00 – 17:00" },
  { day: "Saturday", time: "09:30 – 16:00" },
  { day: "Sunday", time: "Closed" },
];
