export interface PasswordRuleItem {
  key: 'minLength' | 'hasUppercase' | 'hasLowercase' | 'hasNumber' | 'hasSpecial';
  label: string;
  met: boolean;
}

/**
 * Evaluate strong password criteria for new account registration and password resets.
 */
export function getPasswordChecks(password: string): PasswordRuleItem[] {
  return [
    { key: 'minLength', label: '8+ chars', met: password.length >= 8 },
    { key: 'hasUppercase', label: 'Uppercase (A-Z)', met: /[A-Z]/.test(password) },
    { key: 'hasLowercase', label: 'Lowercase (a-z)', met: /[a-z]/.test(password) },
    { key: 'hasNumber', label: 'Number (0-9)', met: /[0-9]/.test(password) },
    { key: 'hasSpecial', label: 'Symbol (!@#$...)', met: /[^A-Za-z0-9\s]/.test(password) },
  ];
}

/**
 * Return an actionable error message if the password fails strong-password requirements, or null when valid.
 */
export function validateStrongPassword(password: string): string | null {
  if (!password) {
    return 'Password is required.';
  }
  if (/\s/.test(password)) {
    return 'Password must not contain spaces.';
  }
  const missing = getPasswordChecks(password)
    .filter((rule) => !rule.met)
    .map((rule) => rule.label);

  if (missing.length > 0) {
    return `Use a strong password. Missing: ${missing.join(', ')}.`;
  }
  return null;
}
