import { z } from "zod";

export const orderFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Enter the customer's full name.")
    .max(80, "That name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter an email address.")
    .email("Enter a valid email address."),
  countryIso: z.string().trim().length(2, "Select a country."),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number.")
    .max(20, "That phone number is too long.")
    .regex(/^[0-9()+\-\s]+$/, "Use digits, spaces, or hyphens."),
  productId: z.string().uuid("Select a product."),
  quantity: z
    .number({ error: "Enter a quantity." })
    .int("Use a whole number.")
    .min(1, "Minimum quantity is 1.")
    .max(999, "Maximum quantity is 999."),
  unitPrice: z
    .number({ error: "Select a product to set a price." })
    .positive("Select a product to set a price.")
    .max(100_000, "That price is too high."),
  status: z.enum(["pending", "preparing", "delivered"]),
});

export type OrderFormValues = z.infer<typeof orderFormSchema>;

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a product name.")
    .max(80, "That name is too long."),
  scent: z
    .string()
    .trim()
    .min(2, "Describe the scent or style.")
    .max(120, "That description is too long."),
  price: z
    .number({ error: "Enter a price." })
    .positive("Price must be greater than zero.")
    .max(100_000, "That price is too high."),
  stock: z
    .number({ error: "Enter the stock quantity." })
    .int("Use a whole number.")
    .min(0, "Stock can't be negative.")
    .max(9999, "That stock quantity is too high."),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name."),
    email: z
      .string()
      .trim()
      .min(1, "Enter your email address.")
      .email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "That password is too long."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

export type SignUpValues = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Enter your email address.")
      .email("Enter a valid email address."),
    token: z.string().min(1, "This reset link is invalid."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "That password is too long."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
