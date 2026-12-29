// Fake sales. Shape: GET /sales/:id
export const sales = [
  {
    id: 's1', invoiceNo: 1, date: '2026-12-29T05:30:00.000Z', customer: null,
    items: [{ name: 'Rice', unit: 'kg', qtyMilli: 1500, pricePaise: 6000, linePaise: 9000 }],
    discountPaise: 0, totalPaise: 9000, paidPaise: 9000, method: 'cash', status: 'active',
  },
];
