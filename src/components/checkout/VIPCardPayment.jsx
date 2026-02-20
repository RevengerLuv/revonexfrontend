import React, { useState } from 'react';
import { CreditCard, Lock, Check, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const VIPCardPayment = ({ amount, currency = 'INR', storeId, orderId, createOrder, onSuccess, onError }) => {
    const [formData, setFormData] = useState({
        cardNumber: '',
        expiryDate: '',
        cvv: ''
    });
    const [loading, setLoading] = useState(false);
    const [validated, setValidated] = useState(false);
    const [availableBalance, setAvailableBalance] = useState(null);
    const [errors, setErrors] = useState({});

    // Format card number with spaces
    const formatCardNumber = (value) => {
        const cleaned = value.replace(/\s/g, '');
        const chunks = cleaned.match(/.{1,4}/g) || [];
        return chunks.join(' ');
    };

    // Format expiry date as MM/YY
    const formatExpiryDate = (value) => {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length >= 2) {
            return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
        }
        return cleaned;
    };

    const handleChange = (field, value) => {
        let formattedValue = value;

        if (field === 'cardNumber') {
            const cleaned = value.replace(/\s/g, '');
            // Allow up to 19 digits (standard for many cards, including spaces it will be more)
            if (cleaned.length <= 19) {
                formattedValue = formatCardNumber(cleaned);
            } else {
                return;
            }
        } else if (field === 'expiryDate') {
            const cleaned = value.replace(/\D/g, '');
            if (cleaned.length <= 4) {
                formattedValue = formatExpiryDate(cleaned);
            } else {
                return;
            }
        } else if (field === 'cvv') {
            if (value.length <= 4 && /^\d*$/.test(value)) {
                formattedValue = value;
            } else {
                return;
            }
        }

        setFormData(prev => ({ ...prev, [field]: formattedValue }));
        setErrors(prev => ({ ...prev, [field]: '' }));
    };

    const validateForm = () => {
        const newErrors = {};

        const cleanedCardNumber = formData.cardNumber.replace(/\s/g, '');
        // Allow card numbers from 13 to 19 digits
        if (!cleanedCardNumber || cleanedCardNumber.length < 13 || cleanedCardNumber.length > 19) {
            newErrors.cardNumber = 'Invalid card number';
        }

        if (!formData.expiryDate || formData.expiryDate.length !== 5) {
            newErrors.expiryDate = 'Invalid expiry date';
        } else {
            const [month, year] = formData.expiryDate.split('/');
            const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
            if (expiry < new Date()) {
                newErrors.expiryDate = 'Card has expired';
            }
        }

        if (!formData.cvv || formData.cvv.length < 3) {
            newErrors.cvv = 'Invalid CVV';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleValidate = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);

            const response = await api.post('/api/vip-cards/validate-payment', {
                cardNumber: formData.cardNumber.replace(/\s/g, ''),
                expiryDate: formData.expiryDate,
                cvv: formData.cvv,
                amount: Math.round(amount),
                currency
            });

            if (response.data.success && response.data.valid) {
                setValidated(true);
                setAvailableBalance(response.data.availableBalance);
                toast.success('Card validated successfully');
            } else {
                toast.error(response.data.message || 'Card validation failed');
            }
        } catch (error) {
            console.error('Validation error:', error);
            const errorMsg = error.response?.data?.message || 'Card validation failed';
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        try {
            setLoading(true);

            let activeOrderId = orderId;
            // Create order if not provided
            if (!activeOrderId && createOrder) {
                try {
                    activeOrderId = await createOrder();
                } catch (err) {
                    console.error('Order creation failed:', err);
                    toast.error('Failed to create order');
                    setLoading(false);
                    return;
                }
            }

            const response = await api.post('/api/vip-cards/process-payment', {
                cardNumber: formData.cardNumber.replace(/\s/g, ''),
                expiryDate: formData.expiryDate,
                cvv: formData.cvv,
                amount,
                currency,
                storeId,
                orderId: activeOrderId
            });

            if (response.data.success) {
                toast.success('Payment successful!');
                if (onSuccess) {
                    onSuccess(response.data.data);
                }
            } else {
                toast.error(response.data.message || 'Payment failed');
            }
        } catch (error) {
            console.error('Payment error:', error);
            const errorMsg = error.response?.data?.message || 'Payment processing failed';
            toast.error(errorMsg);
            if (onError) {
                onError(errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                <Lock className="w-4 h-4" />
                <span>Secure VIP Card Payment</span>
            </div>

            {/* Card Number */}
            <div>
                <label className="block text-sm font-medium mb-2">Card Number</label>
                <div className="relative">
                    <input
                        type="text"
                        value={formData.cardNumber}
                        onChange={(e) => handleChange('cardNumber', e.target.value)}
                        placeholder="1234 5678 9012 3456"
                        disabled={validated}
                        className={`w-full px-4 py-3 pl-12 bg-gray-800/50 border ${errors.cardNumber ? 'border-red-500' : 'border-gray-700/50'
                            } rounded-xl focus:outline-none focus:border-purple-500 disabled:opacity-50 text-base md:text-lg tracking-wider font-mono`}
                    />
                    <CreditCard className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                {errors.cardNumber && (
                    <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {errors.cardNumber}
                    </p>
                )}
            </div>

            {/* Expiry and CVV */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-2">Expiry Date</label>
                    <input
                        type="text"
                        value={formData.expiryDate}
                        onChange={(e) => handleChange('expiryDate', e.target.value)}
                        placeholder="MM/YY"
                        disabled={validated}
                        className={`w-full px-4 py-3 bg-gray-800/50 border ${errors.expiryDate ? 'border-red-500' : 'border-gray-700/50'
                            } rounded-xl focus:outline-none focus:border-purple-500 disabled:opacity-50`}
                    />
                    {errors.expiryDate && (
                        <p className="text-red-400 text-sm mt-1">{errors.expiryDate}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">CVV</label>
                    <input
                        type="password"
                        value={formData.cvv}
                        onChange={(e) => handleChange('cvv', e.target.value)}
                        placeholder="123"
                        maxLength={4}
                        disabled={validated}
                        className={`w-full px-4 py-3 bg-gray-800/50 border ${errors.cvv ? 'border-red-500' : 'border-gray-700/50'
                            } rounded-xl focus:outline-none focus:border-purple-500 disabled:opacity-50`}
                    />
                    {errors.cvv && (
                        <p className="text-red-400 text-sm mt-1">{errors.cvv}</p>
                    )}
                </div>
            </div>

            {/* Validated Info */}
            {validated && availableBalance !== null && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 text-green-400 mb-2">
                        <Check className="w-5 h-5" />
                        <span className="font-semibold">Card Validated</span>
                    </div>
                    <div className="text-sm text-gray-300">
                        Available Balance: {currency === 'INR' ? '₹' : '$'}{availableBalance?.toLocaleString()}
                    </div>
                </div>
            )}

            {/* Amount to Pay */}
            <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <span className="text-gray-400">Amount to Pay:</span>
                    <span className="text-2xl font-bold text-white">
                        {currency === 'INR' ? '₹' : '$'}{amount?.toLocaleString()}
                    </span>
                </div>
            </div>

            {/* Action Buttons */}
            {!validated ? (
                <button
                    onClick={handleValidate}
                    disabled={loading}
                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            Validating...
                        </>
                    ) : (
                        <>Validate Card</>
                    )}
                </button>
            ) : (
                <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            Processing Payment...
                        </>
                    ) : (
                        <>
                            <Lock className="w-5 h-5" />
                            Pay {currency === 'INR' ? '₹' : '$'}{amount?.toLocaleString()}
                        </>
                    )}
                </button>
            )}

            <p className="text-xs text-gray-500 text-center">
                Your payment is secured with end-to-end encryption
            </p>
        </div>
    );
};

export default VIPCardPayment;
