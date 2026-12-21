export const BUYER_PROFILE = Object.freeze({
  fullName: 'Nguyen Ha Linh',
  studentId: '24520963',
  university: 'UIT - VNUHCM',
  campaign: 'Vietnam 11.11 Mega-Sale',
});

export const FLASH_SALE_ITEMS = [
  {
    id: 'vn-1111-kb-01',
    name: 'Keychron K2 Mechanical Keyboard',
    category: 'Keyboards',
    originalPriceVnd: 2290000,
    salePriceVnd: 1390000,
    stock: 5,
    initialStock: 5,
    badge: '11.11 Hot Deal',
  },
  {
    id: 'vn-1111-mouse-02',
    name: 'Logitech G304 Wireless Gaming Mouse',
    category: 'Mice',
    originalPriceVnd: 990000,
    salePriceVnd: 549000,
    stock: 4,
    initialStock: 4,
    badge: 'Limited Stock',
  },
  {
    id: 'vn-1111-hub-03',
    name: 'Anker 7-in-1 USB-C Hub',
    category: 'Accessories',
    originalPriceVnd: 1150000,
    salePriceVnd: 690000,
    stock: 6,
    initialStock: 6,
    badge: 'Mega Flash',
  },
  {
    id: 'vn-1111-stand-04',
    name: 'Aluminum Ergonomic Laptop Stand',
    category: 'Workspace',
    originalPriceVnd: 650000,
    salePriceVnd: 329000,
    stock: 8,
    initialStock: 8,
    badge: 'Student Pick',
  },
];

/**
 * Format a numeric VND price for display.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatVnd(amount) {
  return `${Number(amount).toLocaleString('en-US')} VND`;
}
