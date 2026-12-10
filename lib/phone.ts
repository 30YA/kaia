export function normalizeDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)));
}

export function normalizeMobile(value: string) {
  const number = normalizeDigits(value).replace(/\s/g, "");
  return number.startsWith("+98") ? `0${number.slice(3)}` : number;
}

export function isIranianMobile(number: string) {
  return /^09[0-9]{9}$/.test(number);
}
