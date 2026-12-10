const persianNumber = new Intl.NumberFormat("fa-IR");

export function formatNumber(value: number) {
  return persianNumber.format(value);
}

export function formatPrice(priceToman: number) {
  return `${formatNumber(priceToman)} تومان`;
}

export function formatDigits(value: string) {
  return value.replace(/[0-9]/g, (digit) => String.fromCharCode(0x06f0 + Number(digit)));
}
