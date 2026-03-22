export function formatCnpj(cnpj: string | number): string {
  const cleaned = String(cnpj).replace(/\D/g, "").padStart(14, "0");

  return cleaned.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
}
