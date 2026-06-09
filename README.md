# Amazon WFM Order Filter

A Chrome extension that hides Whole Foods Market (and Amazon Fresh) orders from your Amazon order history page.

## Why

Amazon's order history mixes Whole Foods and Amazon Fresh grocery orders with your regular purchases, making it hard to find what you're looking for. This extension filters them out automatically — with a toggle to show them back on demand.

## Features

- Hides WFM/Amazon Fresh orders on page load with no flash of content
- Badge in the bottom-right corner shows how many orders are hidden
- Toggle slider to show/hide WFM orders without reloading the page
- Toggle state persists across page navigations
- Works on all Amazon order history URL patterns

## Installation

Chrome does not allow installing extensions from outside the Web Store without enabling Developer Mode first.

1. Clone or download this repository
   ```
   git clone https://github.com/khirata/amazon-wfm-filter.git
   ```
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `amazon-wfm-filter` folder
6. Navigate to [Amazon Order History](https://www.amazon.com/gp/your-account/order-history) — WFM orders will be hidden automatically

## Usage

| Action | How |
|--------|-----|
| Hide WFM orders | Automatic on page load |
| Show WFM orders | Click the toggle slider in the badge (bottom-right) |
| Hide again | Click the toggle slider again |

The badge label updates to show the count and current state (e.g. `WFM: 3 orders hidden`).

## Updating

1. Pull the latest changes
   ```
   git pull
   ```
2. Go to `chrome://extensions`
3. Click the **reload** icon on the Amazon WFM Filter card

## Uninstallation

1. Go to `chrome://extensions`
2. Find **Amazon WFM Filter**
3. Click **Remove**

## How It Works

The extension uses two content scripts injected into Amazon order history pages:

- **`hide-orders.css`** — injected at `document_start`, immediately sets `visibility: hidden` on all order card selectors so no orders flash before the JS runs
- **`content.js`** — injected at `document_idle`, scans every order card, stamps `data-wfm-order` on matches, and lifts the hidden state for non-WFM cards; a `MutationObserver` re-runs the scan when Amazon dynamically loads more orders

Matched patterns:
- `Whole Foods` / `Whole Foods Market`
- `Amazon Fresh`
- `WFM` followed by a store number (e.g. `WFM 123`)

## Supported URLs

- `amazon.com/gp/your-account/order-history`
- `amazon.com/your-orders/orders`
- `amazon.com/gp/css/order-history`
- `amazon.com/orders`

## Important Notes

- **Orders are only hidden from view** — they remain in your Amazon account and order records unchanged. Nothing is deleted or modified on Amazon's side.
- **Hidden orders leave gaps** — the page does not reflow or pull in older orders to fill the space. If a page shows 10 orders and 3 are WFM, you will see 7 orders with empty space where the WFM orders were.

## Limitations

- Works on `amazon.com` only (US). International domains (`.co.jp`, `.co.uk`, etc.) are not currently supported.
- Amazon occasionally changes their DOM structure. If orders stop being filtered, open DevTools on the order history page, inspect an order card, and [open an issue](https://github.com/khirata/amazon-wfm-filter/issues) with the class names you see.

## License

MIT
