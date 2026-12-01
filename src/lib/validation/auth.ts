import * as Yup from "yup";
import { NAME_MAX_LENGTH } from "@/lib/auth/session";

export interface LoginValues {
  name: string;
  email: string;
  password: string;
}

export const loginSchema: Yup.ObjectSchema<LoginValues> = Yup.object({
  name: Yup.string().trim().required("Name is required").max(NAME_MAX_LENGTH, `Name must be ${NAME_MAX_LENGTH} characters or fewer`),
  email: Yup.string().trim().required("Email is required").email("Enter a valid email address"),
  password: Yup.string().required("Password is required").min(6, "Password must be at least 6 characters"),
});
