/** IBAN di forma svizzera per i test: conto «PROVA0000000» di una banca 00000 che non esiste. */
export function fakeIban(): string {
  const account = '00000PROVA0000000';
  const digits = `${account}CH00`.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  const check = BigInt(98) - (BigInt(digits) % BigInt(97));
  return `CH${String(check).padStart(2, '0')}${account}`;
}
