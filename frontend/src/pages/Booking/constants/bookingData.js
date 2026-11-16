
export const services = [
  "Electrical repair",
  "Plumbing",
  "Painting",
  "Carpentry",
  "Air conditioning",
  "Cleaning",
];

export const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i + 1);
  return {
    day: d.toLocaleDateString("en-US", { weekday: "short" }),
    date: d.getDate(),
    month: d.toLocaleDateString("en-US", { month: "short" }),
    full: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    available: i !== 2,
  };
});

export const timeGroups = [
  { title: "Morning", slots: ["08:00", "09:30", "11:00"] },
  { title: "Afternoon", slots: ["13:00", "14:30", "15:30", "17:00"] },
  { title: "Evening", slots: ["18:30", "20:00"] },
];


export const addressValues = {
  Home: "23 Rue Abdelkrim El Khattabi, Maarif",
  Work: "Casablanca Finance City, Casablanca",
};

export const urgencyOptions = [
  ["Flexible", "Within a few days"],
  ["Normal", "Scheduled service"],
  ["Urgent", "Priority request"],
];