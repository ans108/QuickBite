import api, { formatPKR } from '../api/axios';

export const WELCOME_MESSAGE = {
  id: 'welcome',
  sender: 'bot',
  text: "Hi! I'm QuickBite Assistant. Ask me about our active deals, promo vouchers, delivery fees, pickup branches, or type your order number (e.g. QB-1001) to check live status!",
  actions: [],
};

export const QUICK_PROMPTS = [
  'Best Deals & Promo Codes?',
  'How do I track my order?',
  'Delivery fee & pickup branches?',
  'What are the most popular items?',
  'How do I place an order & pay?',
  'Order issue or need help?',
];

const RESPONSES = {
  deals: {
    text:
      'Active QuickBite Deals & Vouchers:\n' +
      '• WACKY DEAL: Large Pizza + 2 Lava Cakes — Rs. 1,700\n' +
      '• DUO FEAST COMBO (2 Medium Pizzas + 6 Wings + 1.5L Drink) — Rs. 2,850\n' +
      '• FAMILY PARTY PACK — Rs. 4,450\n\n' +
      'Promo Codes (apply in Cart):\n' +
      '• QUICK20 — 20% OFF any order\n' +
      '• WELCOME200 — Rs. 200 OFF on orders Rs. 800+',
    actions: [
      { type: 'applyVoucher', label: 'Apply QUICK20', code: 'QUICK20', variant: 'primary' },
      { type: 'scrollCategory', label: 'View Deals', target: 'category-DEALS', variant: 'outline' },
    ],
  },
  track: {
    text:
      'Track your meal across our 5-stage live kitchen tracker:\n' +
      'Order Placed → Prep → Bake → Quality Check → Out for Delivery → Delivered\n\n' +
      'Status updates automatically every 5 seconds. Type your order number right here (e.g. QB-1001) or open the Live Tracker page!',
    actions: [{ type: 'navigate', label: 'Open Live Tracker', to: '/track', variant: 'primary' }],
  },
  delivery: {
    text:
      'Delivery & Store Pickup Options:\n' +
      '• Home Delivery: Flat Rs. 150 fee (Cash on Delivery)\n' +
      '• Store Pickup: FREE across all 5 branches:\n' +
      '  - Gulberg III Flagship, Lahore\n' +
      '  - DHA Phase 5, Lahore\n' +
      '  - Johar Town, Lahore\n' +
      '  - Clifton Block 4, Karachi\n' +
      '  - F-7 Markaz, Islamabad\n\n' +
      'Tip: Tap LOCATE ME inside the New Address map to auto-pin your spot!',
    actions: [{ type: 'openDeliveryModal', label: 'Change Delivery / Pickup', variant: 'primary' }],
  },
  popular: {
    text:
      'Customer Favorites Right Now:\n' +
      '• CREAMY TIKKA PIZZA — from Rs. 750\n' +
      '• CROWN CRUST CHEESY — from Rs. 950\n' +
      '• CREAMY CHICKEN ALFREDO PASTA — Rs. 850\n' +
      '• CHEESY CHICKEN TIKKA ROLLS — Rs. 650\n' +
      '• CHOCO LAVA CAKE — Rs. 420',
    actions: [
      { type: 'scrollCategory', label: 'Browse Pizzas', target: 'category-PIZZAS', variant: 'primary' },
    ],
  },
  orderPay: {
    text:
      'How to Order & Pay (Cash on Delivery):\n' +
      '1) Tap any menu item, choose size/option & add kitchen notes.\n' +
      '2) Click ADD TO CART.\n' +
      '3) Open your Cart (sign in if prompted) & apply QUICK20 or WELCOME200.\n' +
      '4) Confirm your address & phone, then tap PLACE COD ORDER.',
    actions: [{ type: 'openCart', label: 'Open My Cart', variant: 'primary' }],
  },
  help: {
    text:
      'You can cancel your order directly from My Orders or the Live Tracker page as long as it is still in the Order Placed or Prep stage.\n\n' +
      'Once it reaches the Bake stage, please call support at 0300-1112233 (or email support@quickbite.pk for wrong address, delay, or kitchen note help).',
    actions: [
      { type: 'navigate', label: 'Go to My Orders', to: '/my-orders', variant: 'primary' },
      { type: 'tel', label: 'Call 0300-1112233', href: 'tel:03001112233', variant: 'outline' },
    ],
  },
};

export async function getChatbotReply(rawText) {
  const input = String(rawText || '').trim();
  const lower = input.toLowerCase();

  // 1. Live Order Lookup by QB-XXXX
  const orderMatch = input.match(/\bQB-\d+\b/i);
  if (orderMatch) {
    const orderCode = orderMatch[0].toUpperCase();
    try {
      const { data: order } = await api.get(`/orders/${encodeURIComponent(orderCode)}`);
      const modeLabel = order.deliveryType === 'pickup' ? 'Store Pickup' : 'Delivery';
      const itemCount = Array.isArray(order.items)
        ? order.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
        : 0;

      return {
        text:
          `Live Status for Order #${order.orderNumber}:\n` +
          `• Stage: ${order.status}\n` +
          `• Mode: ${modeLabel} (${order.paymentMethod || 'COD'})\n` +
          `• Items: ${itemCount} • Total: ${formatPKR(order.totalAmount)}`,
        actions: [
          {
            type: 'navigate',
            label: 'Track Live →',
            to: `/track/${order.orderNumber}`,
            variant: 'primary',
          },
        ],
      };
    } catch {
      return {
        text: `I couldn't find order #${orderCode}. Double-check the number (e.g. QB-1001) or check your My Orders page.`,
        actions: [
          { type: 'navigate', label: 'Open Live Tracker', to: '/track', variant: 'outline' },
          { type: 'navigate', label: 'View My Orders', to: '/my-orders', variant: 'primary' },
        ],
      };
    }
  }

  // 2. Cancellation intent (prioritized before track/orderPay so "cancel my order" hits directly)
  if (lower.includes('cancel')) {
    return RESPONSES.help;
  }

  // 3. Deals & Vouchers
  if (
    lower.includes('deal') ||
    lower.includes('promo') ||
    lower.includes('voucher') ||
    lower.includes('discount') ||
    lower.includes('quick20') ||
    lower.includes('welcome200') ||
    lower.includes('code') ||
    lower.includes('offer')
  ) {
    return RESPONSES.deals;
  }

  // 3. Live Order Tracking
  if (
    lower.includes('track') ||
    lower.includes('status') ||
    lower.includes('where is') ||
    lower.includes('stage') ||
    lower.includes('bake') ||
    lower.includes('prep')
  ) {
    return RESPONSES.track;
  }

  // 4. Delivery Fee & Pickup Branches
  if (
    lower.includes('delivery') ||
    lower.includes('fee') ||
    lower.includes('pickup') ||
    lower.includes('branch') ||
    lower.includes('lahore') ||
    lower.includes('karachi') ||
    lower.includes('islamabad') ||
    lower.includes('gulberg') ||
    lower.includes('dha') ||
    lower.includes('clifton') ||
    lower.includes('locate') ||
    lower.includes('address')
  ) {
    return RESPONSES.delivery;
  }

  // 5. Popular Menu Items
  if (
    lower.includes('popular') ||
    lower.includes('best seller') ||
    lower.includes('favorite') ||
    lower.includes('recommend') ||
    lower.includes('pizza') ||
    lower.includes('pasta') ||
    lower.includes('tikka') ||
    lower.includes('alfredo') ||
    lower.includes('lava') ||
    lower.includes('menu')
  ) {
    return RESPONSES.popular;
  }

  // 6. Ordering & COD Payment
  if (
    lower.includes('place an order') ||
    lower.includes('order & pay') ||
    lower.includes('how do i order') ||
    lower.includes('pay') ||
    lower.includes('cod') ||
    lower.includes('cash') ||
    lower.includes('checkout') ||
    lower.includes('cart')
  ) {
    return RESPONSES.orderPay;
  }

  // 7. Support / Order Issues
  if (
    lower.includes('issue') ||
    lower.includes('help') ||
    lower.includes('problem') ||
    lower.includes('wrong') ||
    lower.includes('delay') ||
    lower.includes('late') ||
    lower.includes('cancel') ||
    lower.includes('modify') ||
    lower.includes('contact') ||
    lower.includes('support') ||
    lower.includes('phone')
  ) {
    return RESPONSES.help;
  }

  // Fallback
  return {
    text:
      "I can help with active deals, promo vouchers (QUICK20 / WELCOME200), delivery & pickup branches, popular dishes, or live order lookup.\n\nTap any quick question chip below or enter your order ID (like QB-1001)!",
    actions: [
      { type: 'scrollCategory', label: 'View Deals', target: 'category-DEALS', variant: 'outline' },
      { type: 'navigate', label: 'Open Live Tracker', to: '/track', variant: 'primary' },
    ],
  };
}
