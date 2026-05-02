// pages/OrderConfirmationPage.jsx

import React, { useState, useEffect } from 'react';

import { useParams, useNavigate } from 'react-router-dom';

import { motion } from 'framer-motion';

import {

  CheckCircle, Download, Copy, Shield, Clock,

  Package, Gift, ArrowLeft, Home, AlertTriangle,

  ExternalLink, Mail, Lock, User, Key, Sparkles

} from 'lucide-react';

import { toast } from 'react-hot-toast';

import apiService from '../services/api';



const OrderConfirmationPage = () => {

  const { orderId } = useParams();

  const navigate = useNavigate();

  const [order, setOrder] = useState(null);

  const [deliveryDetails, setDeliveryDetails] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const [revealedItems, setRevealedItems] = useState({});

  const [copiedItems, setCopiedItems] = useState({});

  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes

  const [isPolling, setIsPolling] = useState(false);



  useEffect(() => {

    if (orderId) {

      fetchOrderDetails();

    }

  }, [orderId]);



  useEffect(() => {

    let pollInterval;

    if (order && (order.paymentStatus === 'pending' || order.paymentStatus === 'processing' || order.paymentStatus === 'waiting' || order.paymentStatus === 'confirming')) {

      setIsPolling(true);

      pollInterval = setInterval(() => {

        fetchOrderDetails(true);

      }, 5000); // Poll every 5 seconds

    } else if (order && order.paymentStatus === 'paid' && deliveryDetails.length === 0) {

      // If paid but no delivery yet, still poll a few times

      setIsPolling(true);

      pollInterval = setInterval(() => {

        fetchOrderDetails(true);

      }, 5000);

    } else {

      setIsPolling(false);

    }

    return () => clearInterval(pollInterval);

  }, [order, deliveryDetails]);



  useEffect(() => {

    const timer = setInterval(() => {

      setTimeRemaining(prev => {

        if (prev <= 1) {

          clearInterval(timer);

          return 0;

        }

        return prev - 1;

      });

    }, 1000);



    return () => clearInterval(timer);

  }, []);



  const formatTime = (seconds) => {

    const mins = Math.floor(seconds / 60);

    const secs = seconds % 60;

    return `${mins}:${secs.toString().padStart(2, '0')}`;

  };



  const fetchOrderDetails = async (isBackground = false) => {

    try {

      if (!isBackground) setLoading(true);



      // Fetch order

      const orderResponse = await apiService.get(`/api/orders/${orderId}`);



      if (orderResponse.data.success) {

        const fetchedOrder = orderResponse.data.data;

        setOrder(fetchedOrder);



        // Fetch delivery details if paid

        if (fetchedOrder.paymentStatus === 'paid') {

          const deliveryResponse = await apiService.get(`/api/orders/${orderId}/deliver`);



          if (deliveryResponse.data.success && deliveryResponse.data.deliveryDetails && deliveryResponse.data.deliveryDetails.length > 0) {

            setDeliveryDetails(deliveryResponse.data.deliveryDetails);

            setError(null);

            setIsPolling(false);

          } else if (!isBackground) {

            // Only set error if not polling

            setError('Payment confirmed, but items are being prepared. This usually takes less than a minute.');

          }

        }

      }

    } catch (err) {

      console.error('Error fetching order:', err);

      if (!isBackground) {

        setError(err.message || 'Failed to load order details');

      }

    } finally {

      if (!isBackground) setLoading(false);

    }

  };



  const handleCopy = async (text, productId, credentialType) => {

    try {

      await navigator.clipboard.writeText(text);

      setCopiedItems(prev => ({

        ...prev,

        [`${productId}-${credentialType}`]: true

      }));

      setTimeout(() => {

        setCopiedItems(prev => ({

          ...prev,

          [`${productId}-${credentialType}`]: false

        }));

      }, 2000);

      toast.success('Copied to clipboard!');

    } catch (error) {

      toast.error('Failed to copy');

    }

  };



  const handleReveal = (productId, credentialType) => {

    setRevealedItems(prev => ({

      ...prev,

      [`${productId}-${credentialType}`]: true

    }));

  };



  const getCredentialIcon = (key) => {

    const icons = {

      email: <Mail className="w-5 h-5" />,

      password: <Lock className="w-5 h-5" />,

      username: <User className="w-5 h-5" />,

      key: <Key className="w-5 h-5" />,

      license: <Shield className="w-5 h-5" />

    };

    return icons[key.toLowerCase()] || <Key className="w-5 h-5" />;

  };



  if (loading) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">

        <div className="text-center">

          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-gray-300">Loading your order details...</p>

        </div>

      </div>

    );

  }



  if (error && !isPolling) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center p-4">

        <div className="max-w-md text-center">

          <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-white mb-2">Oops!</h2>

          <p className="text-gray-400 mb-6">{error}</p>

          <button

            onClick={() => navigate('/')}

            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-bold"

          >

            Return Home

          </button>

        </div>

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">

      {/* Header */}

      <header className="sticky top-0 z-10 bg-gray-900/80 backdrop-blur-lg border-b border-gray-800">

        <div className="max-w-6xl mx-auto px-4 py-4">

          <div className="flex items-center justify-between">

            <button

              onClick={() => navigate('/')}

              className="flex items-center gap-2 text-gray-400 hover:text-white"

            >

              <ArrowLeft className="w-5 h-5" />

              Back to Store

            </button>



            <div className="flex items-center gap-3">

              <div className="px-3 py-1 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-full">

                <div className="flex items-center gap-2">

                  <Clock className="w-4 h-4 text-blue-400" />

                  <span className="text-sm font-medium">{formatTime(timeRemaining)}</span>

                </div>

              </div>

              <div className="text-sm text-gray-400">

                Order: <span className="font-mono font-bold">{orderId}</span>

              </div>

            </div>

          </div>

        </div>

      </header>



      {/* Main Content */}

      <main className="max-w-6xl mx-auto px-4 py-8">

        {/* Success Banner */}

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          className="mb-8 text-center"

        >

          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-600 to-emerald-500 mb-4">

            <CheckCircle className="w-10 h-10" />

          </div>

          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">

            🎉 Order Complete!

          </h1>

          <p className="text-gray-400 text-lg">

            Your digital products are ready. Access them below.

          </p>

        </motion.div>



        {/* Order Summary */}

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ delay: 0.1 }}

          className="bg-gradient-to-br from-gray-800/50 to-gray-900/30 border border-gray-700/30 rounded-2xl p-6 mb-8"

        >

          <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-4">

            <h2 className="text-xl font-bold">Order Summary</h2>

            <div className="flex items-center gap-3">

              {isPolling && (

                <div className="flex items-center gap-2 text-blue-400 text-sm">

                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>

                  Waiting for confirmation...

                </div>

              )}

              <span className={`px-3 py-1 text-sm rounded-full ${order?.paymentStatus === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'

                }`}>

                {order?.paymentStatus?.toUpperCase() || 'CANCELLED'} • {order?.currency === 'USD' ? '$' : '₹'}{order?.total}

              </span>

            </div>

          </div>



          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <div className="p-4 bg-gray-900/50 rounded-xl">

              <div className="flex items-center gap-3 mb-2">

                <Package className="w-5 h-5 text-blue-400" />

                <h3 className="font-medium">Products</h3>

              </div>

              <p className="text-2xl font-bold">{deliveryDetails.length}</p>

            </div>



            <div className="p-4 bg-gray-900/50 rounded-xl">

              <div className="flex items-center gap-3 mb-2">

                <Gift className="w-5 h-5 text-purple-400" />

                <h3 className="font-medium">Delivery</h3>

              </div>

              <p className="text-lg font-bold text-green-400">Instant</p>

            </div>



            <div className="p-4 bg-gray-900/50 rounded-xl">

              <div className="flex items-center gap-3 mb-2">

                <Shield className="w-5 h-5 text-yellow-400" />

                <h3 className="font-medium">Security</h3>

              </div>

              <p className="text-lg font-bold">Encrypted</p>

            </div>

          </div>

        </motion.div>



        {/* Security Alert */}

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ delay: 0.2 }}

          className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-2xl p-6 mb-8"

        >

          <div className="flex items-start gap-4">

            <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0" />

            <div>

              <h3 className="font-bold text-yellow-300 mb-2">Important Security Notice</h3>

              <ul className="text-yellow-400/80 space-y-1">

                <li>• These credentials are shown only once - save them now</li>

                <li>• Change passwords immediately on first login</li>

                <li>• Do not share these credentials with anyone</li>

                <li>• This page expires in {formatTime(timeRemaining)}</li>

              </ul>

            </div>

          </div>

        </motion.div>



        {/* Products Delivery */}

        {order?.paymentStatus === 'paid' && deliveryDetails.length > 0 ? (

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ delay: 0.3 }}

            className="space-y-6"

          >

            <h2 className="text-2xl font-bold mb-4">Your Digital Products</h2>



            {deliveryDetails.map((detail, index) => (

              <div

                key={index}

                className="bg-gradient-to-br from-gray-800/50 to-gray-900/30 border border-gray-700/30 rounded-2xl p-6"

              >

                <div className="flex items-center justify-between mb-6">

                  <div className="flex items-center gap-4">

                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center">

                      <Package className="w-6 h-6 text-blue-400" />

                    </div>

                    <div>

                      <h3 className="text-xl font-bold">{detail.productName}</h3>

                      <p className="text-gray-400 text-sm">Delivered {new Date(detail.deliveredAt).toLocaleString()}</p>

                    </div>

                  </div>

                  <div className="flex items-center gap-2">

                    <Sparkles className="w-5 h-5 text-yellow-400" />

                    <span className="text-sm font-medium text-yellow-400">Premium</span>

                  </div>

                </div>



                {/* Attachments & Visuals */}

                {(detail.photoUrl || detail.fileUrl || detail.color) && (

                  <div className="flex flex-wrap gap-4 mb-6">

                    {detail.color && (

                      <div className="flex-1 min-w-[150px] max-w-[200px]">

                        <p className="text-xs text-gray-400 mb-2">Item Color</p>

                        <div className="flex items-center gap-3 bg-gray-900/50 p-3 rounded-xl border border-gray-700">

                          <div

                            className="w-10 h-10 rounded-full border border-gray-600 shadow-sm"

                            style={{ backgroundColor: detail.color }}

                          />

                          <div>

                            <div className="text-sm font-medium">{detail.color}</div>

                            <div className="text-xs text-gray-500">Selected Color</div>

                          </div>

                        </div>

                      </div>

                    )}



                    {detail.photoUrl && (

                      <div className="flex-1 min-w-[200px]">

                        <p className="text-xs text-gray-400 mb-1">Attached Photo</p>

                        <img

                          src={detail.photoUrl.startsWith('http') ? detail.photoUrl : `https://revonex-backend.onrender.com${detail.photoUrl.startsWith('/uploads') ? detail.photoUrl : `/uploads/${detail.photoUrl}`}`}

                          alt="Attachment"

                          className="w-full h-32 object-cover rounded-xl border border-gray-700 cursor-pointer hover:border-purple-500 transition-colors"

                          onClick={() => window.open(detail.photoUrl.startsWith('http') ? detail.photoUrl : `https://revonex-backend.onrender.com${detail.photoUrl.startsWith('/uploads') ? detail.photoUrl : `/uploads/${detail.photoUrl}`}`, '_blank')}

                        />

                      </div>

                    )}



                    {detail.fileUrl && (

                      <div className="flex-1 min-w-[200px]">

                        <p className="text-xs text-gray-400 mb-1">Attached Document</p>

                        <a

                          href={detail.fileUrl.startsWith('http') ? detail.fileUrl : `https://revonex-backend.onrender.com${detail.fileUrl.startsWith('/uploads') ? detail.fileUrl : `/uploads/${detail.fileUrl}`}`}

                          download

                          target="_blank"

                          rel="noreferrer"

                          className="flex items-center gap-3 p-4 bg-blue-600/10 border border-blue-500/30 rounded-xl hover:bg-blue-600/20 transition-all"

                        >

                          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">

                            <Download className="w-6 h-6 text-white" />

                          </div>

                          <div className="overflow-hidden">

                            <div className="font-bold text-blue-400 truncate">Download File</div>

                            <div className="text-xs text-gray-400 truncate">

                              {detail.fileName || detail.fileUrl.split('/').pop()}

                            </div>

                          </div>

                        </a>

                      </div>

                    )}

                  </div>

                )}



                {/* Credentials Grid */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {Object.entries(detail.credentials || {}).map(([key, value]) => {

                    const isSensitive = ['password', 'key', 'license'].includes(key.toLowerCase());

                    const isRevealed = revealedItems[`${detail.productId}-${key}`];

                    const isCopied = copiedItems[`${detail.productId}-${key}`];



                    return (

                      <div

                        key={key}

                        className="bg-gray-900/50 border border-gray-700/50 rounded-xl p-4"

                      >

                        <div className="flex items-center justify-between mb-3">

                          <div className="flex items-center gap-2">

                            <div className="w-8 h-8 rounded-lg bg-gray-800/50 border border-gray-700/50 flex items-center justify-center">

                              {getCredentialIcon(key)}

                            </div>

                            <span className="font-medium capitalize">

                              {key === 'email' ? 'Email Address' :

                                key === 'password' ? 'Password' :

                                  key === 'username' ? 'Username' :

                                    key === 'key' ? 'Access Key' :

                                      key === 'license' ? 'License Key' : key}

                            </span>

                          </div>



                          <div className="flex items-center gap-2">

                            {isSensitive && !isRevealed ? (

                              <button

                                onClick={() => handleReveal(detail.productId, key)}

                                className="px-3 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center gap-1"

                              >

                                Reveal

                              </button>

                            ) : null}



                            <button

                              onClick={() => handleCopy(value, detail.productId, key)}

                              className={`p-2 rounded-lg border ${isCopied

                                ? 'bg-green-500/20 border-green-500/30 text-green-400'

                                : 'bg-gray-800/50 border-gray-700/50 hover:bg-gray-800'

                                }`}

                            >

                              {isCopied ? '✓' : 'Copy'}

                            </button>

                          </div>

                        </div>



                        {isSensitive ? (

                          isRevealed ? (

                            <code className="block w-full p-3 bg-gray-900 rounded-lg font-mono text-sm break-all">

                              {value}

                            </code>

                          ) : (

                            <div className="h-10 bg-gray-800 rounded-lg animate-pulse"></div>

                          )

                        ) : (

                          <code className="block w-full p-3 bg-gray-900 rounded-lg font-mono text-sm break-all">

                            {value}

                          </code>

                        )}

                      </div>

                    );

                  })}

                </div>



                {/* Quick Actions */}

                <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-700/30">

                  <button

                    onClick={() => {

                      const content = Object.entries(detail.credentials || {})

                        .map(([key, value]) => `${key}: ${value}`)

                        .join('\n');

                      navigator.clipboard.writeText(content);

                      toast.success('All credentials copied!');

                    }}

                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center gap-2"

                  >

                    <Copy className="w-4 h-4" />

                    Copy All

                  </button>



                  <button

                    onClick={() => {

                      const content = `Product: ${detail.productName}\n\n` +

                        Object.entries(detail.credentials || {})

                          .map(([key, value]) => `${key}: ${value}`)

                          .join('\n');



                      const blob = new Blob([content], { type: 'text/plain' });

                      const url = URL.createObjectURL(blob);

                      const a = document.createElement('a');

                      a.href = url;

                      a.download = `${detail.productName.replace(/[^a-z0-9]/gi, '_')}.txt`;

                      document.body.appendChild(a);

                      a.click();

                      document.body.removeChild(a);

                      URL.revokeObjectURL(url);



                      toast.success('Downloaded as file!');

                    }}

                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90 rounded-lg flex items-center gap-2 font-bold"

                  >

                    <Download className="w-4 h-4" />

                    Save as File

                  </button>

                </div>

              </div>

            ))}

          </motion.div>

        ) : (

          <div className="text-center py-20 bg-gray-800/20 rounded-2xl border border-gray-700/30">

            <Clock className="w-16 h-16 text-blue-400 mx-auto mb-4 animate-pulse" />

            <h3 className="text-xl font-bold mb-2">

              {order?.paymentStatus === 'paid' ? 'Gearing up your delivery...' : 'Waiting for payment confirmation...'}

            </h3>

            <p className="text-gray-400 px-4">

              {order?.paymentStatus === 'paid'

                ? 'Your items are being assigned. This shouldn\'t take long.'

                : 'Blockchain confirmations usually take a few minutes. This page will update automatically.'}

            </p>

          </div>

        )}



        {/* Final Actions */}

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ delay: 0.4 }}

          className="mt-12 text-center"

        >

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/30 border border-gray-700/30 rounded-2xl p-8">

            <Shield className="w-16 h-16 text-green-400 mx-auto mb-4" />

            <h3 className="text-2xl font-bold mb-2">Your Purchase is Complete!</h3>

            <p className="text-gray-400 mb-6 max-w-2xl mx-auto">

              Thank you for your purchase. Your credentials have been securely delivered.

              For your security, this page will expire in {formatTime(timeRemaining)}.

            </p>



            <div className="flex flex-col sm:flex-row gap-4 justify-center">

              <button

                onClick={() => navigate('/')}

                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-bold hover:opacity-90 flex items-center gap-2 justify-center"

              >

                <Home className="w-5 h-5" />

                Continue Shopping

              </button>



              <button

                onClick={() => {

                  // Download all credentials

                  const content = deliveryDetails.map(detail => {

                    return `Product: ${detail.productName}\n` +

                      Object.entries(detail.credentials || {})

                        .map(([key, value]) => `${key}: ${value}`)

                        .join('\n') +

                      '\n' + '='.repeat(50) + '\n';

                  }).join('\n');



                  const blob = new Blob([content], { type: 'text/plain' });

                  const url = URL.createObjectURL(blob);

                  const a = document.createElement('a');

                  a.href = url;

                  a.download = `credentials_${orderId}.txt`;

                  document.body.appendChild(a);

                  a.click();

                  document.body.removeChild(a);

                  URL.revokeObjectURL(url);



                  toast.success('All credentials downloaded!');

                }}

                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold hover:opacity-90 flex items-center gap-2 justify-center"

              >

                <Download className="w-5 h-5" />

                Download All Credentials

              </button>

            </div>

          </div>

        </motion.div>

      </main>



      {/* Footer */}

      <footer className="mt-12 border-t border-gray-800 py-8">

        <div className="max-w-6xl mx-auto px-4 text-center">

          <p className="text-gray-500 text-sm">

            Need help? Contact support at support@store.com •

            Order #{orderId} •

            Delivered on {new Date().toLocaleDateString()}

          </p>

          <div className="flex items-center justify-center gap-6 mt-4">

            <span className="text-xs text-gray-600">🔒 SSL Encrypted</span>

            <span className="text-xs text-gray-600">𖤐 Instant Delivery</span>

            <span className="text-xs text-gray-600">🛡️ Secure Storage</span>

          </div>

        </div>

      </footer>

    </div>

  );

};



export default OrderConfirmationPage;
