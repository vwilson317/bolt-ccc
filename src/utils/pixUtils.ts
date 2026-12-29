const field = (id: string, value: string) =>
  `${id}${String(value.length).padStart(2, '0')}${value}`;

// CRC-16/CCITT-FALSE, required by the BR Code spec
const crc16 = (payload: string): string => {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

/**
 * Builds a static PIX "BR Code". Bank apps need this format to scan a QR code;
 * a QR containing only the raw key is not recognised.
 * Name (max 25 chars) and city (max 15) must be plain ASCII.
 */
export const buildPixCode = (key: string, amount: number, name: string, city: string): string => {
  const payload =
    field('00', '01') +
    field('26', field('00', 'br.gov.bcb.pix') + field('01', key)) +
    field('52', '0000') +
    field('53', '986') +
    field('54', amount.toFixed(2)) +
    field('58', 'BR') +
    field('59', name) +
    field('60', city) +
    field('62', field('05', '***')) +
    '6304';
  return payload + crc16(payload);
};
