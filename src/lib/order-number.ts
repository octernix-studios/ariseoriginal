/** Order numbers look like AR-7K3QF9XW. Random, so they can't be guessed or counted; no 0/O/1/I/L mix-ups. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const LENGTH = 8;

export function newOrderNo() {
  let code = "";
  while (code.length < LENGTH) {
    // Bytes past the last full multiple are skipped, so every character is equally likely.
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < 256 - (256 % ALPHABET.length)) code += ALPHABET[byte % ALPHABET.length];
  }
  return `AR-${code}`;
}

/** Accepts what people type ("ar 7k3qf9xw") and returns the stored form, or null if it can't be one. */
export function parseOrderNo(input: string) {
  const code = input.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^AR(?=.{8}$)/, "");
  return code.length === LENGTH && [...code].every((c) => ALPHABET.includes(c)) ? `AR-${code}` : null;
}
