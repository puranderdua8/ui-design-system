import type { Line } from "./basket";

/** Sample contents (invented books). Replace with the customer's real basket. */
export const initialLines: Line[] = [
  {
    quantity: 1,
    book: { id: "tide", title: "The Tide Clock", author: "Mara Ellison", format: "Paperback", price: 999, cover: ["#1d4e6b", "#f5ead6"] },
  },
  {
    quantity: 2,
    book: { id: "orchard", title: "Orchard at Night", author: "Tomas Reyne", format: "Hardback", price: 1650, cover: ["#5a2a3a", "#f7e3c4"] },
  },
  {
    quantity: 1,
    book: { id: "maps", title: "Small Maps", author: "Ines Okafor", format: "Paperback", price: 850, cover: ["#d9a441", "#22190c"] },
  },
];
