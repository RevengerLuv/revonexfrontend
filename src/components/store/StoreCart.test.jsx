import { getOrderPaymentReference } from './StoreCart';

describe('StoreCart checkout helpers', () => {
  it('uses public orderId for payment references before falling back to Mongo ids', () => {
    expect(getOrderPaymentReference({ orderId: 'ORD-123', _id: 'mongo-123' })).toBe('ORD-123');
    expect(getOrderPaymentReference({ _id: 'mongo-123' })).toBe('mongo-123');
    expect(getOrderPaymentReference({ id: 'id-123' })).toBe('id-123');
  });
});
