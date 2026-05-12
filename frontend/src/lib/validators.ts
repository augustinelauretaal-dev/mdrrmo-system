export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^(09|\+639)\d{9}$/.test(phone.replace(/\s/g, ''));
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
}

export function isValidCoordinates(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export function validateRegisterForm(data: {
  full_name: string;
  email: string;
  password: string;
  phone_number: string;
  barangay: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.full_name.trim()) errors.full_name = 'Full name is required';
  if (!isValidEmail(data.email)) errors.email = 'Invalid email address';
  if (!isStrongPassword(data.password)) errors.password = 'Password must be 8+ chars with uppercase and number';
  if (!isValidPhone(data.phone_number)) errors.phone_number = 'Invalid Philippine phone number';
  if (!data.barangay) errors.barangay = 'Barangay is required';
  return errors;
}
