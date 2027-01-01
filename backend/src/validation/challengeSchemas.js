import { z } from "zod";

export const categories = ["SPORT", "LEARNING", "READING", "HEALTH", "PERSONAL", "OTHER"];

export const createChallengeSchema = z.object({
  title: z.string().trim().min(3, "Nazwa musi mieć co najmniej 3 znaki").max(80, "Nazwa może mieć maksymalnie 80 znaków"),
  description: z.string().trim().max(1000, "Opis może mieć maksymalnie 1000 znaków").optional().default(""),
  category: z.enum(categories, { message: "Wybierz kategorię z listy" }),
  durationDays: z.coerce.number().int("Liczba dni musi być liczbą całkowitą").min(1, "Wyzwanie musi trwać co najmniej 1 dzień").max(365, "Wyzwanie może trwać maksymalnie 365 dni"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Nieprawidłowa data startu"),
});