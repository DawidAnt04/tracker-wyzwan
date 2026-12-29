import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nazwa musi mieć co najmniej 2 znaki").max(50, "Nazwa może mieć maksymalnie 50 znaków"),
  email: z.string().trim().toLowerCase().email("Nieprawidłowy adres e-mail"),
  password: z.string().min(8, "Hasło musi mieć co najmniej 8 znaków").max(72, "Hasło może mieć maksymalnie 72 znaki"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Nieprawidłowy adres e-mail"),
  password: z.string().min(1, "Podaj hasło"),
});

export const googleSchema = z.object({
  credential: z.string().min(1, "Brak danych logowania Google"),
});