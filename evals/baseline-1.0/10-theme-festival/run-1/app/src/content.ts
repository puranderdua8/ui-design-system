// Placeholder festival details: replace with the real ones.
export const festival = {
  name: "Fizz & Wonder",
  dates: "22–23 May 2027",
  venue: "Riverside Park Pavilion",
};

export type Activity = {
  time: string;
  title: string;
  place: string;
  ages: string;
  blurb: string;
  icon: string;
};

export const days: { id: string; label: string; activities: Activity[] }[] = [
  {
    id: "sat",
    label: "Saturday 22 May",
    activities: [
      { time: "10:00", title: "Giant Bubble Lab", place: "Splash Tent", ages: "Ages 3+", icon: "🫧", blurb: "Make bubbles bigger than you are and find out why they are always round." },
      { time: "11:30", title: "Build a Rocket", place: "Launch Lawn", ages: "Ages 6+", icon: "🚀", blurb: "Design a paper rocket, then fire it with a blast of air." },
      { time: "13:00", title: "Creepy-Crawly Safari", place: "Meadow", ages: "All ages", icon: "🐞", blurb: "Hunt for minibeasts with magnifying glasses and a friendly ecologist." },
      { time: "14:30", title: "The Big Bang Show", place: "Main Stage", ages: "Ages 5+", icon: "💥", blurb: "Foam fountains, flying ping-pong balls and some very loud pops." },
    ],
  },
  {
    id: "sun",
    label: "Sunday 23 May",
    activities: [
      { time: "10:00", title: "Slime Kitchen", place: "Splash Tent", ages: "Ages 4+", icon: "🧪", blurb: "Mix a stretchy batch and learn what makes it wobble." },
      { time: "11:30", title: "Robot Playground", place: "Pavilion Hall", ages: "Ages 7+", icon: "🤖", blurb: "Give a little robot instructions and steer it through a maze." },
      { time: "13:00", title: "Planet Dome", place: "Star Tent", ages: "Ages 5+", icon: "🪐", blurb: "Lie back under an inflatable sky and tour the solar system." },
      { time: "14:30", title: "Volcano Finale", place: "Main Stage", ages: "All ages", icon: "🌋", blurb: "Help count down the eruption of our biggest model volcano." },
    ],
  },
];

export const tickets = [
  { id: "child", name: "Young Explorer", price: "£8", detail: "One child aged 3–15, one day. Grown-up needed." },
  { id: "adult", name: "Grown-up", price: "£10", detail: "One adult, one day. Under-3s come free." },
  { id: "family", name: "Family Crew", price: "£30", detail: "Two adults and two children, one day." },
  { id: "weekend", name: "Weekend Family", price: "£52", detail: "Two adults and two children, both days." },
];
