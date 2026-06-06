const WFM_PATTERNS = [
  /whole\s*foods/i,
  /amazon\s*fresh/i,
  /wfm\s*\d{3}/i,
];

function isWholeFoodsOrder(card) {
  const text = card.textContent || '';
  return WFM_PATTERNS.some(p => p.test(text));
}

function filterOrders() {
  // New order history UI: .your-orders-module cards
  const cards = document.querySelectorAll(
    '.order-card, [data-component="orderCard"], .js-order-card, ' +
    '.a-box-group.order, .shipment-container, ' +
    // Older UI rows
    '[class*="order-card"], [id*="order-"]'
  );

  let hidden = 0;

  cards.forEach(card => {
    if (isWholeFoodsOrder(card)) {
      card.style.display = 'none';
      hidden++;
    }
  });

  updateBadge(hidden);
}

function updateBadge(count) {
  let badge = document.getElementById('wfm-filter-badge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'wfm-filter-badge';
    badge.style.cssText = `
      position: fixed;
      bottom: 16px;
      right: 16px;
      background: #232f3e;
      color: #ff9900;
      font-family: Arial, sans-serif;
      font-size: 13px;
      padding: 8px 14px;
      border-radius: 6px;
      z-index: 9999;
      box-shadow: 0 2px 8px rgba(0,0,0,.4);
      pointer-events: none;
    `;
    document.body.appendChild(badge);
  }
  badge.textContent = count > 0
    ? `WFM Filter: ${count} order${count !== 1 ? 's' : ''} hidden`
    : 'WFM Filter: active';
}

// Run on load, then watch for dynamic content (pagination / infinite scroll)
filterOrders();

const observer = new MutationObserver(() => filterOrders());
observer.observe(document.body, { childList: true, subtree: true });
