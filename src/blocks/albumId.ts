/** "Caribana 2024" → "caribana-2024": the address of an album on its page. */
export const albumId = (title = '') =>
  title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
