export function sanitizePhoneInput(raw: string): string {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isValidIndianPhone(value: string): boolean {
  return /^[6-9]\d{9}$/.test(String(value || '').trim());
}

export function validatePhone(value: string, lang: 'gu' | 'en' = 'gu'): string {
  const clean = String(value || '').trim();
  if (!clean) {
    return lang === 'gu' ? 'મોબાઇલ નંબર લખવો જરૂરી છે.' : 'Mobile number is required.';
  }
  if (!/^\d+$/.test(clean)) {
    return lang === 'gu' ? 'ફક્ત અંકો (0-9) જ દાખલ કરો.' : 'Enter digits only (0-9).';
  }
  if (clean.length !== 10) {
    return lang === 'gu'
      ? `પૂરા 10 અંકનો મોબાઇલ નંબર લખો (હાલ ${clean.length}/10 છે).`
      : `Enter exact 10 digits (currently ${clean.length}/10).`;
  }
  if (!/^[6-9]/.test(clean)) {
    return lang === 'gu'
      ? 'માન્ય મોબાઇલ નંબર 6, 7, 8 અથવા 9 થી શરૂ થવો જોઈએ.'
      : 'Mobile number must start with 6, 7, 8, or 9.';
  }
  return '';
}

export function validateRequiredText(
  value: string,
  minLen: number,
  labelGu: string,
  labelEn: string,
  lang: 'gu' | 'en' = 'gu'
): string {
  const clean = String(value || '').trim();
  if (!clean) {
    return lang === 'gu' ? `${labelGu} લખવું જરૂરી છે.` : `${labelEn} is required.`;
  }
  if (clean.length < minLen) {
    return lang === 'gu'
      ? `${labelGu} ઓછામાં ઓછા ${minLen} અક્ષરનું હોવું જોઈએ.`
      : `${labelEn} must be at least ${minLen} characters.`;
  }
  return '';
}

export function validateAgeValue(value: string, lang: 'gu' | 'en' = 'gu'): string {
  const clean = String(value ?? '').trim();
  if (!clean) {
    return lang === 'gu' ? 'ઉંમર લખવી જરૂરી છે.' : 'Age is required.';
  }
  const num = Number(clean);
  if (!Number.isInteger(num) || num < 0 || num > 120) {
    return lang === 'gu' ? 'માન્ય ઉંમર (0 થી 120) દાખલ કરો.' : 'Enter a valid age between 0 and 120.';
  }
  return '';
}
