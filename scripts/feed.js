// ─── FEED ─────────────────────────────────────────────────

const FEED_URL = './feed.php';
 
// In-memory cache keyed by SKU
const productCache = new Map();

function parsePrice(str) {
  if (!str) return null;
  // "45 EUR" → 45
  return parseFloat(str.replace(/[^\d.]/g, ''));
}

function parseEntry(entry) {
  const g = (tag) => {
    const el = entry.getElementsByTagNameNS('http://base.google.com/ns/1.0', tag)[0];
    return el ? el.textContent.trim() : null;
  };

  // Use plain <id> tag (no namespace) as the SKU key
  const plainId = entry.getElementsByTagName('id')[0];
  const id = plainId ? plainId.textContent.trim() : null;

  return {
    id:          id,
    title:       g('title'),
    description: g('description'),
    brand:       g('brand'),
    price:       parsePrice(g('price')),
    sale_price:  parsePrice(g('sale_price')),
    image:       g('image_link'),
  };
}

export async function initFeed() {
  try {
    console.log('📦 Fetching product feed...');
    const response = await fetch(FEED_URL);
    const text = await response.text();

    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'application/xml');

    const entries = xml.getElementsByTagName('entry');

    for (const entry of entries) {
      const product = parseEntry(entry);
      if (product.id) {
        productCache.set(product.id, product);
      }
    }

    // ─── TEMPORARY DEBUG ──────────────────────────────────
    console.log('🔍 Total cached products:', productCache.size);
    console.log('🔍 First 5 cached keys:', [...productCache.keys()].slice(0, 5));
    console.log('🔍 Direct lookup test:', productCache.get('IPAPER-NI-EL-002'));

    // Log the raw parsed entry for the first entry to check structure
    const firstEntry = entries[0];
    const firstParsed = parseEntry(firstEntry);
    console.log('🔍 First parsed entry:', firstParsed);

    // Check raw id tag content for first entry
    const rawId = firstEntry.getElementsByTagName('id')[0];
    console.log('🔍 Raw first <id> textContent:', rawId ? JSON.stringify(rawId.textContent) : 'NOT FOUND');
    // ─────────────────────────────────────────────────────

    console.log(`✅ Feed loaded — ${productCache.size} products cached`);
  } catch (err) {
    console.error('❌ Failed to load product feed:', err);
  }
}

export function getProductBySku(sku) {
  const product = productCache.get(sku);
  if (!product) {
    console.warn(`⚠️ Product not found in feed: ${sku}`);
    // DEBUG: check if there's a key that looks similar
    const similar = [...productCache.keys()].filter(k => k.includes('NI-EL'));
    console.log('🔍 Similar keys in cache:', similar);
    return null;
  }
  return product;
}