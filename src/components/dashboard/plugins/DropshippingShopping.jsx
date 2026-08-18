import React, { useState, useEffect, useCallback } from 'react';
import { ShoppingBag, Search, Filter, ChevronLeft, ChevronRight, X, Minus, Plus, Truck, Zap, ArrowLeft, MapPin, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';
import apiService from '../../../services/api';
import toast from 'react-hot-toast';
import { getImageUrl } from '../../../utils/imageHelpers';

// ── Product Card ──
const ProductCard = ({ product, onClick }) => (
  <div onClick={() => onClick(product)} className="group bg-gray-800/60 border border-gray-700/50 rounded-2xl overflow-hidden hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-500/10 transition-all cursor-pointer">
    <div className="aspect-square bg-gray-900/50 overflow-hidden">
      <img src={getImageUrl(product.images?.[0])} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
    </div>
    <div className="p-4 space-y-2">
      <h3 className="font-semibold text-white truncate">{product.name}</h3>
      <span className="inline-block text-xs bg-gray-700/60 text-gray-300 px-2 py-0.5 rounded-full">{product.category}</span>
      <div className="flex items-baseline gap-2 pt-1">
        <span className="text-lg font-bold text-teal-400">₹{product.dropshippingPrice}</span>
        <span className="text-xs text-gray-500 line-through">₹{product.suggestedSellingPrice}</span>
      </div>
      <div className="text-xs text-gray-400">Base: ₹{product.basePrice} · Stock: {product.stock} {product.unit}</div>
    </div>
  </div>
);

// ── Profit Calculator ──
const ProfitCalculator = ({ costPerPiece, qty, sellingPrice, onSellingPriceChange }) => {
  const totalCost = costPerPiece * qty;
  const revenue = sellingPrice * qty;
  const profit = revenue - totalCost;
  const margin = totalCost > 0 ? ((profit / totalCost) * 100).toFixed(1) : 0;
  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-5 space-y-3">
      <h4 className="text-sm font-bold text-teal-400 uppercase tracking-wider">Profit Calculator</h4>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="text-gray-400">Cost per piece:</div><div className="text-white font-medium">₹{costPerPiece}</div>
        <div className="text-gray-400">Qty you're buying:</div><div className="text-white font-medium">{qty}</div>
        <div className="text-gray-400">Your total cost:</div><div className="text-white font-medium">₹{totalCost.toFixed(2)}</div>
        <div className="text-gray-400">Your selling price:</div>
        <div><input type="number" value={sellingPrice} onChange={e => onSellingPriceChange(Number(e.target.value))} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-white text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none" min={0} /></div>
        <div className="text-gray-400">Projected revenue:</div><div className="text-emerald-400 font-medium">₹{revenue.toFixed(2)}</div>
        <div className="text-gray-400">Net profit:</div><div className={`font-bold ${profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>₹{profit.toFixed(2)} ({margin}%)</div>
      </div>
    </div>
  );
};

// ── Wholesale Flow Modal ──
const WholesaleFlow = ({ product, storeId, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState(product.minOrderQty || 1);
  const [sellingPrice, setSellingPrice] = useState(product.suggestedSellingPrice);
  const [address, setAddress] = useState({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
  const [loading, setLoading] = useState(false);
  const [paymentMode, setPaymentMode] = useState('online'); // 'online' (100%) or 'cod' (60% advance)

  const total = product.basePrice * qty;
  const advance = paymentMode === 'online' ? total : Math.ceil(total * 0.60 * 100) / 100;
  const rest = total - advance;

  const handlePay = async () => {
    setLoading(true);
    try {
      const res = await apiService.post('/api/plugins/dropshipping/order/wholesale', {
        storeId, items: [{ supplierProductId: product._id, quantity: qty, sellingPrice }], customerDetails: address, paymentMode
      });
      const { razorpayOrder, razorpayKeyId, order } = res.data.data;
      const options = {
        key: razorpayKeyId, amount: razorpayOrder.amount, currency: razorpayOrder.currency,
        name: 'Revonex Dropshipping', description: paymentMode === 'online' ? `Wholesale payment for ${product.name}` : `Wholesale advance for ${product.name}`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await apiService.post('/api/plugins/dropshipping/order/razorpay/verify', {
              razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature, storeId
            });
            toast.success('Wholesale order placed successfully!');
            onSuccess?.();
          } catch { toast.error('Payment verification failed'); }
        },
        theme: { color: '#14b8a6' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) { toast.error(err.message || 'Failed to create order'); }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2"><Truck className="w-5 h-5 text-teal-400" /> Wholesale Purchase</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        {/* Step indicators */}
        <div className="flex gap-2">
          {[1, 2, 3].map(s => <div key={s} className={`flex-1 h-1 rounded-full ${step >= s ? 'bg-teal-500' : 'bg-gray-700'}`} />)}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={getImageUrl(product.images?.[0])} alt="" className="w-16 h-16 rounded-lg object-cover" />
              <div><div className="font-medium text-white">{product.name}</div><div className="text-sm text-gray-400">₹{product.basePrice}/{product.unit} · Min: {product.minOrderQty}</div></div>
            </div>
            <div>
              <label className="text-sm text-gray-400">Quantity</label>
              <div className="flex items-center gap-3 mt-1">
                <button onClick={() => setQty(Math.max(product.minOrderQty, qty - 1))} className="p-2 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700"><Minus className="w-4 h-4" /></button>
                <input type="number" value={qty} onChange={e => setQty(Math.max(product.minOrderQty, Number(e.target.value)))} className="w-20 text-center bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white" />
                <button onClick={() => setQty(qty + 1)} className="p-2 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
            <ProfitCalculator costPerPiece={product.basePrice} qty={qty} sellingPrice={sellingPrice} onSellingPriceChange={setSellingPrice} />
            <button onClick={() => setStep(2)} className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium transition-colors">Continue to Delivery</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2"><MapPin className="w-4 h-4" /> Delivery Address</h4>
            {['name', 'phone', 'address', 'city', 'state', 'pincode'].map(f => (
              <input key={f} placeholder={f.charAt(0).toUpperCase() + f.slice(1)} value={address[f]} onChange={e => setAddress({ ...address, [f]: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:border-teal-500 outline-none" />
            ))}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-2.5 border border-gray-700 text-gray-300 rounded-xl hover:bg-gray-800">Back</button>
              <button onClick={() => setStep(3)} disabled={!address.name || !address.phone || !address.address} className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium disabled:opacity-50">Continue to Payment</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2"><CreditCard className="w-4 h-4" /> Payment Summary</h4>

            {/* Payment Mode Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentMode('online')}
                className={`p-3 rounded-xl border-2 text-left transition-all ${paymentMode === 'online' ? 'border-teal-500 bg-teal-500/10' : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMode === 'online' ? 'border-teal-500' : 'border-gray-500'}`}>
                    {paymentMode === 'online' && <div className="w-2 h-2 rounded-full bg-teal-500" />}
                  </div>
                  <span className="text-sm font-semibold text-white">Pay Online</span>
                </div>
                <p className="text-xs text-gray-400 ml-6">Full payment now</p>
              </button>
              <button
                onClick={() => setPaymentMode('cod')}
                className={`p-3 rounded-xl border-2 text-left transition-all ${paymentMode === 'cod' ? 'border-teal-500 bg-teal-500/10' : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMode === 'cod' ? 'border-teal-500' : 'border-gray-500'}`}>
                    {paymentMode === 'cod' && <div className="w-2 h-2 rounded-full bg-teal-500" />}
                  </div>
                  <span className="text-sm font-semibold text-white">Cash on Delivery</span>
                </div>
                <p className="text-xs text-gray-400 ml-6">60% advance + 40% COD</p>
              </button>
            </div>

            {/* Price Breakdown */}
            <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Total</span><span className="text-white font-medium">₹{total.toFixed(2)}</span></div>
              {paymentMode === 'online' ? (
                <div className="flex justify-between"><span className="text-gray-400">Pay Now</span><span className="text-teal-400 font-bold">₹{total.toFixed(2)}</span></div>
              ) : (
                <>
                  <div className="flex justify-between"><span className="text-gray-400">Advance (60%)</span><span className="text-teal-400 font-bold">₹{advance.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Rest on Delivery (40%)</span><span className="text-white">₹{rest.toFixed(2)}</span></div>
                </>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-2.5 border border-gray-700 text-gray-300 rounded-xl hover:bg-gray-800">Back</button>
              <button onClick={handlePay} disabled={loading} className="flex-1 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-bold disabled:opacity-50">
                {loading ? 'Processing...' : paymentMode === 'online' ? `Pay ₹${total.toFixed(2)}` : `Pay ₹${advance.toFixed(2)} Advance`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DropshippingFlow = ({ product, storeId, onClose, onSuccess }) => {
  const [qty, setQty] = useState(product.minOrderQty || 1);
  const [sellingPrice, setSellingPrice] = useState(product.suggestedSellingPrice);
  const [loadingFree, setLoadingFree] = useState(false);
  const [loadingPay, setLoadingPay] = useState(false);
  const margin = sellingPrice - product.dropshippingPrice;
  const marginPct = product.dropshippingPrice > 0 ? ((margin / product.dropshippingPrice) * 100).toFixed(1) : 0;
  const totalCost = product.dropshippingPrice * qty;
  const totalMarginProjection = margin * qty;

  // Path A — No Payment Needed (list now, pay later)
  const handleAddFree = async () => {
    if (sellingPrice <= product.dropshippingPrice) {
      toast.error('Selling price must be higher than cost for profit!');
      return;
    }
    setLoadingFree(true);
    try {
      await apiService.post('/api/plugins/dropshipping/inventory', {
        storeId,
        supplierProductId: product._id,
        quantityOwned: 0,
        sellingPrice,
        purchaseType: 'dropshipping',
        prePaid: false
      });
      toast.success(`✅ ${product.name} listed in your store! Pay when customer orders.`);
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add to inventory');
    }
    setLoadingFree(false);
  };

  // Path B — Pay Now (pre-pay via UPI/Inr)
  const handlePayNow = async () => {
    if (sellingPrice <= product.dropshippingPrice) {
      toast.error('Selling price must be higher than cost for profit!');
      return;
    }
    setLoadingPay(true);
    try {
      const res = await apiService.post('/api/plugins/dropshipping/order/dropshipping', {
        storeId,
        supplierProductId: product._id,
        quantity: qty,
        sellingPrice
      });
      const { razorpayOrder, razorpayKeyId } = res.data.data;
      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Revonex Dropshipping',
        description: `${qty}x ${product.name} (Pre-Pay)`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await apiService.post('/api/plugins/dropshipping/order/razorpay/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              storeId
            });
            toast.success(`✅ ${qty}x ${product.name} pre-purchased! Stock added to inventory.`);
            onSuccess?.();
          } catch { toast.error('Payment verification failed'); }
        },
        theme: { color: '#14b8a6' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create order');
    }
    setLoadingPay(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2"><Zap className="w-5 h-5 text-yellow-400" /> Dropship This Product</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        {/* Product preview */}
        <div className="flex items-center gap-3">
          <img src={getImageUrl(product.images?.[0])} alt="" className="w-16 h-16 rounded-lg object-cover" />
          <div>
            <div className="font-medium text-white">{product.name}</div>
            <div className="text-sm text-gray-400">Supplier cost: ₹{product.dropshippingPrice}/{product.unit}</div>
          </div>
        </div>

        {/* Selling price */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Your selling price (₹)</label>
          <input type="number" value={sellingPrice} onChange={e => setSellingPrice(Number(e.target.value))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-yellow-500 outline-none" min={0} />
          {margin > 0 && <p className="text-xs text-green-400 mt-1">Margin: ₹{margin.toFixed(2)}/piece ({marginPct}%)</p>}
          {margin <= 0 && sellingPrice > 0 && <p className="text-xs text-red-400 mt-1">Selling price must exceed supplier cost!</p>}
        </div>

        {/* ══════ Path A: No Payment Needed ══════ */}
        <div className="border border-gray-700 rounded-xl p-4 space-y-3 bg-gray-800/30">
          <button
            onClick={handleAddFree}
            disabled={loadingFree || loadingPay || sellingPrice <= product.dropshippingPrice}
            className="w-full py-3.5 bg-gradient-to-r from-gray-700 to-gray-600 text-white rounded-xl font-bold disabled:opacity-40 hover:from-gray-600 hover:to-gray-500 transition-all"
          >
            {loadingFree ? 'Adding...' : 'Add to Inventory — No Payment Needed'}
          </button>
          <p className="text-[11px] text-gray-500 leading-relaxed">
            List this product now. Pay only when you receive a customer order. You have 72 hours after each customer order to pay the supplier cost.
          </p>
        </div>

        {/* ══════ Path B: Pay Now ══════ */}
        <div className="border border-yellow-500/30 rounded-xl p-4 space-y-3 bg-yellow-500/5">
          <div className="flex items-center gap-3 mb-2">
            <label className="text-sm text-gray-400">Quantity to pre-purchase:</label>
            <div className="flex items-center gap-2">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-1.5 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 text-white"><Minus className="w-3.5 h-3.5" /></button>
              <input type="number" value={qty} onChange={e => setQty(Math.max(1, Number(e.target.value)))} className="w-16 text-center bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-white focus:border-yellow-500 outline-none text-sm" min={1} />
              <button onClick={() => setQty(qty + 1)} className="p-1.5 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 text-white"><Plus className="w-3.5 h-3.5" /></button>
            </div>
          </div>
          {qty > 0 && (
            <div className="text-xs text-gray-400 space-y-0.5">
              <div>Total cost: <span className="text-teal-400 font-bold">₹{totalCost.toFixed(2)}</span></div>
              <div>Projected profit ({qty} pcs): <span className={totalMarginProjection >= 0 ? 'text-emerald-400 font-bold' : 'text-red-400'}>₹{totalMarginProjection.toFixed(2)}</span></div>
            </div>
          )}
          <button
            onClick={handlePayNow}
            disabled={loadingPay || loadingFree || sellingPrice <= product.dropshippingPrice}
            className="w-full py-3.5 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-xl font-bold disabled:opacity-40 hover:shadow-lg hover:shadow-yellow-500/20 transition-all flex items-center justify-center gap-2"
          >
            <CreditCard className="w-5 h-5" />
            {loadingPay ? 'Processing...' : `Pay Now — ₹${totalCost.toFixed(2)} via UPI/Inr`}
          </button>
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Pre-pay and skip the payment step on every future customer order. Stock is added to your inventory immediately.
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Product Detail Modal ──
const ProductDetail = ({ product, storeId, onClose, onSuccess }) => {
  const [showWholesale, setShowWholesale] = useState(false);
  const [showDropship, setShowDropship] = useState(false);
  const [mainImg, setMainImg] = useState(0);

  if (showWholesale) return <WholesaleFlow product={product} storeId={storeId} onClose={() => setShowWholesale(false)} onSuccess={onSuccess} />;
  if (showDropship) return <DropshippingFlow product={product} storeId={storeId} onClose={() => setShowDropship(false)} onSuccess={onSuccess} />;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 space-y-5">
          <button onClick={onClose} className="flex items-center gap-1 text-sm text-gray-400 hover:text-white"><ArrowLeft className="w-4 h-4" /> Back</button>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Images */}
            <div className="space-y-3">
              <div className="aspect-square bg-gray-800 rounded-xl overflow-hidden">
                <img src={getImageUrl(product.images?.[mainImg])} alt={product.name} className="w-full h-full object-cover" />
              </div>
              {product.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {product.images.map((img, i) => (
                    <button key={i} onClick={() => setMainImg(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 ${i === mainImg ? 'border-teal-500' : 'border-gray-700'}`}>
                      <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Info */}
            <div className="space-y-4">
              <div>
                <span className="text-xs bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded-full">{product.category}</span>
                <h2 className="text-xl font-bold text-white mt-2">{product.name}</h2>
                <p className="text-sm text-gray-400 mt-1">{product.description}</p>
              </div>
              <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">Supplier Base Price</span><span className="text-white">₹{product.basePrice}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Dropshipping Price</span><span className="text-teal-400 font-bold">₹{product.dropshippingPrice}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Suggested Selling</span><span className="text-emerald-400">₹{product.suggestedSellingPrice}</span></div>
              </div>
              <div className="text-sm text-gray-400">Stock: <span className="text-white">{product.stock} {product.unit}</span> · Min Order: <span className="text-white">{product.minOrderQty}</span></div>
              <div className="flex gap-3">
                <button onClick={() => setShowWholesale(true)} className="flex-1 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-teal-500/20 transition-all">
                  <Truck className="w-4 h-4 inline mr-1" /> Wholesale
                </button>
                <button onClick={() => setShowDropship(true)} className="flex-1 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-yellow-500/20 transition-all">
                  <Zap className="w-4 h-4 inline mr-1" /> Dropship
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main Shopping Component ──
const DropshippingShopping = ({ store }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);

  const storeId = store?._id || store?.id;

  // Load Razorpay SDK
  useEffect(() => {
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      document.body.appendChild(s);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (search) params.search = search;
      if (category !== 'all') params.category = category;
      const res = await apiService.get('/api/plugins/dropshipping/products', { params });
      setProducts(res.data.data.products);
      setCategories(res.data.data.categories || []);
      setPagination(res.data.data.pagination);
    } catch { toast.error('Failed to load products'); }
    setLoading(false);
  }, [page, search, category]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><ShoppingBag className="w-6 h-6 text-teal-400" /> Shopping</h1>
          <p className="text-sm text-gray-400 mt-1">Browse supplier products to dropship or wholesale</p>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search products..." className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-teal-500 outline-none" />
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => { setCategory('all'); setPage(1); }} className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${category === 'all' ? 'bg-teal-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>All</button>
        {categories.map(c => (
          <button key={c} onClick={() => { setCategory(c); setPage(1); }} className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${category === c ? 'bg-teal-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>{c}</button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>No products found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map(p => <ProductCard key={p._id} product={p} onClick={setSelectedProduct} />)}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="p-2 bg-gray-800 border border-gray-700 rounded-lg disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm text-gray-400">{page} / {pagination.pages}</span>
          <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page >= pagination.pages} className="p-2 bg-gray-800 border border-gray-700 rounded-lg disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetail product={selectedProduct} storeId={storeId} onClose={() => setSelectedProduct(null)} onSuccess={() => { setSelectedProduct(null); fetchProducts(); }} />
      )}
    </div>
  );
};

export default DropshippingShopping;
