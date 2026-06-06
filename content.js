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
  // Pause the observer while we mutate the DOM to avoid re-entrancy
  observer.disconnect();

  const cards = document.querySelectorAll(
    '.order-card, [data-component="orderCard"], .js-order-card, ' +
    '.a-box-group.order, .shipment-container, ' +
    '[class*="order-card"], [id*="order-"]'
  );

  let hidden = 0;

  cards.forEach(card => {
    if (card.dataset.wfmChecked) {
      if (card.style.display === 'none') hidden++;
      return;
    }
    card.dataset.wfmChecked = '1';
    if (isWholeFoodsOrder(card)) {
      card.style.display = 'none';
      hidden++;
    } else {
      // Undo the CSS blanket-hide applied at document_start
      card.style.visibility = 'visible';
    }
  });

  updateBadge(hidden);

  observer.observe(document.body, { childList: true, subtree: true });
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

// Declare observer before filterOrders() is called so it can disconnect itself
const observer = new MutationObserver(() => filterOrders());

filterOrders();
