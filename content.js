const WFM_PATTERNS = [
  /whole\s*foods/i,
  /amazon\s*fresh/i,
  /wfm\s*\d{3}/i,
];

let filterEnabled = true;

// Load persisted state before first filter run
chrome.storage.local.get('wfmFilterEnabled', result => {
  if (result.wfmFilterEnabled !== undefined) {
    filterEnabled = result.wfmFilterEnabled;
  }
  filterOrders();
});

function isWholeFoodsOrder(card) {
  const text = card.textContent || '';
  return WFM_PATTERNS.some(p => p.test(text));
}

function applyVisibility() {
  const wfmCards = document.querySelectorAll('[data-wfm-order="1"]');
  wfmCards.forEach(card => {
    if (filterEnabled) {
      card.style.display = 'none';
    } else {
      card.style.display = '';
      card.style.visibility = 'visible';
    }
  });
  updateBadge();
}

function filterOrders() {
  observer.disconnect();

  const cards = document.querySelectorAll(
    '.order-card, [data-component="orderCard"], .js-order-card, ' +
    '.a-box-group.order, .a-box.order, .shipment-container, ' +
    '[class*="order-card"]'
  );

  cards.forEach(card => {
    if (card.dataset.wfmChecked) return;
    card.dataset.wfmChecked = '1';
    if (isWholeFoodsOrder(card)) {
      card.dataset.wfmOrder = '1';
      card.style.display = filterEnabled ? 'none' : '';
    } else {
      card.style.visibility = 'visible';
    }
  });

  updateBadge();

  observer.observe(document.body, { childList: true, subtree: true });
}

function updateBadge() {
  const total = document.querySelectorAll('[data-wfm-order="1"]').length;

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
      display: flex;
      align-items: center;
      gap: 10px;
      pointer-events: auto;
      user-select: none;
    `;

    const label = document.createElement('span');
    label.id = 'wfm-filter-label';

    const toggleLabel = document.createElement('label');
    toggleLabel.title = 'Toggle WFM orders';
    toggleLabel.style.cssText = `
      position: relative;
      display: inline-block;
      width: 34px;
      height: 18px;
      flex-shrink: 0;
      cursor: pointer;
    `;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = filterEnabled;
    checkbox.style.cssText = 'opacity:0;width:0;height:0;position:absolute;';

    const slider = document.createElement('span');
    slider.style.cssText = `
      position: absolute;
      inset: 0;
      background: #556;
      border-radius: 18px;
      transition: background .2s;
    `;
    const knob = document.createElement('span');
    knob.id = 'wfm-slider-knob';
    knob.style.cssText = `
      position: absolute;
      height: 12px;
      width: 12px;
      left: 3px;
      bottom: 3px;
      background: #fff;
      border-radius: 50%;
      transition: transform .2s;
    `;
    slider.appendChild(knob);

    checkbox.addEventListener('change', () => {
      filterEnabled = checkbox.checked;
      slider.style.background = checkbox.checked ? '#ff9900' : '#556';
      knob.style.transform = checkbox.checked ? 'translateX(16px)' : '';
      chrome.storage.local.set({ wfmFilterEnabled: filterEnabled });
      applyVisibility();
    });

    toggleLabel.appendChild(checkbox);
    toggleLabel.appendChild(slider);

    badge.appendChild(label);
    badge.appendChild(toggleLabel);
    document.body.appendChild(badge);

    // Set initial slider appearance to match loaded state
    slider.style.background = filterEnabled ? '#ff9900' : '#556';
    knob.style.transform = filterEnabled ? 'translateX(16px)' : '';
  }

  const label = document.getElementById('wfm-filter-label');
  if (label) {
    label.textContent = total > 0
      ? `WFM: ${total} order${total !== 1 ? 's' : ''} ${filterEnabled ? 'hidden' : 'shown'}`
      : 'WFM Filter: active';
  }
}

const observer = new MutationObserver(() => filterOrders());
