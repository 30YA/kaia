const persianNumber = new Intl.NumberFormat("fa-IR");

export function formatNumber(value: number) {
  return persianNumber.format(value);
}

export function formatPrice(priceToman: number) {
  return `${formatNumber(priceToman)} تومان`;
}
