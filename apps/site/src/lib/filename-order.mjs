const natural = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
/** Sort across folders by filename, using the relative path only to break ties. */
export function compareFilenames(left, right) {
  const basename = value => value.replaceAll('\\', '/').split('/').at(-1) || '';
  return natural.compare(basename(left), basename(right)) || natural.compare(left, right) || (left < right ? -1 : left > right ? 1 : 0);
}
