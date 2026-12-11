// The same rules the backend applies, so most mistakes show up before a request.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailError = (email: string) => (EMAIL_PATTERN.test(email) ? undefined : 'Enter a valid email address');

export const newPasswordError = (password: string) =>
  password.length >= 8 ? undefined : 'Password must be at least 8 characters';

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean);
