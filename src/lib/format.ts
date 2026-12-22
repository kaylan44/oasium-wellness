const euros = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
});

export const formatPrice = (cents: number) => euros.format(cents / 100).replace(/\.00$/, "");
