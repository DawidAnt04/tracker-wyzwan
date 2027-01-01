export const categoryLabels = {
  SPORT: "Sport i ruch",
  LEARNING: "Nauka i języki",
  READING: "Czytanie",
  HEALTH: "Zdrowie i nawyki",
  PERSONAL: "Rozwój osobisty",
  OTHER: "Inne",
};

export const statusLabels = {
  UPCOMING: "Nadchodzące",
  ACTIVE: "Trwa",
  FINISHED: "Zakończone",
};

export function formatDate(value) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}.${month}.${year}`;
}