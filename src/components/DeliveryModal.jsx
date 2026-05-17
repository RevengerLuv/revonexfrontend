// components/DeliveryModal.jsx

import React, { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import {

  Download, Copy, Check, Shield, Eye, EyeOff,

  Key, Mail, Lock, User, Gift, ExternalLink,

  Sparkles, Package, Clock, ShieldCheck,

  AlertCircle, QrCode, Share2, Save

} from 'lucide-react';

import { toast } from 'react-hot-toast';



const DeliveryModal = ({

  isOpen,

  onClose,

  deliveryDetails,

  orderId

}) => {

  const [revealedItems, setRevealedItems] = useState({});

  const [copiedItems, setCopiedItems] = useState({});

  const [activeTab, setActiveTab] = useState('all');

  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes timer



  useEffect(() => {

    if (isOpen) {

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

    }

  }, [isOpen]);



  const formatTime = (seconds) => {

    const mins = Math.floor(seconds / 60);

    const secs = seconds % 60;

    return `${mins}:${secs.toString().padStart(2, '0')}`;

  };



  const handleReveal = (productId, credentialType) => {

    setRevealedItems(prev => ({

      ...prev,

      [`${productId}-${credentialType}`]: true

    }));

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



  const getCredentialIcon = (key) => {

    const icons = {

      email: <Mail className="w-4 h-4" />,

      password: <Lock className="w-4 h-4" />,

      username: <User className="w-4 h-4" />,

      key: <Key className="w-4 h-4" />,

      license: <Shield className="w-4 h-4" />,

      serial: <Key className="w-4 h-4" />,

      token: <ShieldCheck className="w-4 h-4" />,

      url: <ExternalLink className="w-4 h-4" />,

      link: <ExternalLink className="w-4 h-4" />,

      code: <QrCode className="w-4 h-4" />

    };

    return icons[key.toLowerCase()] || <Key className="w-4 h-4" />;

  };



  const getCredentialLabel = (key) => {

    const labels = {

      email: 'Email Address',

      password: 'Password',

      username: 'Username',

      key: 'Access Key',

      license: 'License Key',

      serial: 'Serial Number',

      token: 'Access Token',

      url: 'Access URL',

      link: 'Direct Link',

      code: 'Activation Code'

    };

    return labels[key.toLowerCase()] || key;

  };



  const filteredDetails = deliveryDetails.filter(detail => {

    if (activeTab === 'all') return true;

    if (activeTab === 'accounts') {

      return detail.credentials?.email || detail.credentials?.username;

    }

    if (activeTab === 'keys') {

      return detail.credentials?.key || detail.credentials?.license || detail.credentials?.serial;

    }

    if (activeTab === 'links') {

      return detail.credentials?.url || detail.credentials?.link;

    }

    return true;

  });



  const downloadAll = () => {

    const content = deliveryDetails.map(detail => {

      return `

Product: ${detail.productName}

${Object.entries(detail.credentials || {})

          .map(([key, value]) => `${getCredentialLabel(key)}: ${value}`)

          .join('\n')}

${'='.repeat(50)}

      `.trim();

    }).join('\n\n');



    const blob = new Blob([content], { type: 'text/plain' });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `credentials_${orderId}_${Date.now()}.txt`;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);



    toast.success('All credentials downloaded!');

  };



  if (!isOpen) return null;



  return (

    <AnimatePresence>

      <div className="fixed inset-0 z-50 overflow-y-auto">

        {/* Backdrop */}

        <motion.div

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          exit={{ opacity: 0 }}

          className="fixed inset-0 bg-gradient-to-br from-gray-900/90 via-gray-900/80 to-black/90 backdrop-blur-lg"
          onClick={onClose}

        />



        {/* Modal */}

        <div className="flex items-center justify-center min-h-screen p-4">

          <motion.div

            initial={{ scale: 0.9, opacity: 0, y: 20 }}

            animate={{ scale: 1, opacity: 1, y: 0 }}

            exit={{ scale: 0.9, opacity: 0, y: 20 }}

            transition={{ type: 'spring', damping: 25 }}

            className="relative w-full max-w-4xl bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl shadow-2xl overflow-hidden"

          >

            {/* Header */}

            <div className="relative p-8 pb-6 border-b border-gray-700/50">

              <div className="absolute top-6 right-6">

                <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-full">

                  <Clock className="w-3 h-3 text-purple-400" />

                  <span className="text-xs font-medium text-purple-300">

                    {formatTime(timeRemaining)}

                  </span>

                </div>

              </div>



              <div className="flex items-center gap-4">

                <div className="relative">

                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-500 flex items-center justify-center shadow-lg">

                    <Gift className="w-8 h-8 text-white" />

                  </div>

                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center border-2 border-gray-900">

                    <Sparkles className="w-3 h-3 text-white" />

                  </div>

                </div>



                <div className="flex-1">

                  <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">

                    🎉 Your Purchase is Ready!

                  </h2>

                  <p className="text-gray-300 mt-1">

                    Here are your digital products. Save them securely.

                  </p>

                  <div className="flex items-center gap-4 mt-3 text-sm">

                    <div className="flex items-center gap-2 text-gray-400">

                      <Package className="w-4 h-4" />

                      <span>{deliveryDetails.length} product{deliveryDetails.length !== 1 ? 's' : ''}</span>

                    </div>

                    <div className="flex items-center gap-2 text-gray-400">

                      <ShieldCheck className="w-4 h-4" />

                      <span>Secure delivery</span>

                    </div>

                  </div>

                </div>

              </div>

            </div>



            {/* Security Notice */}

            <div className="p-4 border-b border-gray-700/30 bg-gradient-to-r from-yellow-500/10 to-orange-500/10">

              <div className="flex items-start gap-3">

                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />

                <div>

                  <h4 className="font-medium text-yellow-300">Security Notice</h4>

                  <p className="text-sm text-yellow-400/80 mt-1">

                    Maybe you don't see the credentials again so please copy and save them immediately.

                    For security, change passwords on first login.

                  </p>

                </div>

              </div>

            </div>



            {/* Tabs */}

            <div className="px-8 pt-6">

              <div className="flex gap-2 overflow-x-auto pb-2">

                {['all', 'accounts', 'keys', 'links'].map(tab => (

                  <button

                    key={tab}

                    onClick={() => setActiveTab(tab)}

                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize whitespace-nowrap transition-all ${activeTab === tab

                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'

                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-gray-300'

                      }`}

                  >

                    {tab === 'all' ? 'All Items' : tab}

                    {tab !== 'all' && (

                      <span className="ml-2 text-xs opacity-75">

                        ({deliveryDetails.filter(d => {

                          if (tab === 'accounts') return d.credentials?.email || d.credentials?.username;

                          if (tab === 'keys') return d.credentials?.key || d.credentials?.license || d.credentials?.serial;

                          if (tab === 'links') return d.credentials?.url || d.credentials?.link;

                          return false;

                        }).length})

                      </span>

                    )}

                  </button>

                ))}

              </div>

            </div>



            {/* Products List */}

            <div className="p-6 max-h-[60vh] overflow-y-auto">

              <div className="space-y-6">

                {filteredDetails.map((detail, index) => (

                  <motion.div

                    key={`${detail.productId}-${index}`}

                    initial={{ opacity: 0, y: 20 }}

                    animate={{ opacity: 1, y: 0 }}

                    transition={{ delay: index * 0.1 }}

                    className="bg-gradient-to-br from-gray-800/50 to-gray-900/30 border border-gray-700/30 rounded-xl p-6"

                  >

                    <div className="flex items-center justify-between mb-4">

                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center">

                          <Package className="w-5 h-5 text-blue-400" />

                        </div>

                        <div>

                          <h3 className="font-bold text-lg">{detail.productName}</h3>

                          <p className="text-sm text-gray-400">Delivered just now</p>

                        </div>

                      </div>

                      <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-medium rounded-full">

                        Ready

                      </span>

                    </div>



                    {/* Credentials */}

                    <div className="space-y-3">

                      {/* Attachments & Visuals */}

                      {(detail.photoUrl || detail.fileUrl || detail.color) && (

                        <div className="flex flex-wrap gap-4 mb-4">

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

                                onError={(e) => {

                                  e.target.onerror = null;

                                  if (!detail.photoUrl.startsWith('http')) {

                                    e.target.src = detail.photoUrl;

                                  }

                                }}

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



                      {Object.entries(detail.credentials || {}).map(([key, value]) => {

                        const isSensitive = ['password', 'key', 'license', 'token', 'secret'].includes(key.toLowerCase());

                        const isRevealed = revealedItems[`${detail.productId}-${key}`];

                        const isCopied = copiedItems[`${detail.productId}-${key}`];

                        const isHtml = typeof value === 'string' && (value.includes('<') && value.includes('>'));



                        return (

                          <div key={key} className="flex items-start justify-between">

                            <div className="flex items-start gap-3">

                              <div className="w-10 h-10 mt-1 rounded-lg bg-gray-800/50 border border-gray-700/50 flex items-center justify-center flex-shrink-0">

                                {getCredentialIcon(key)}

                              </div>

                              <div className="flex-1 overflow-hidden">

                                <div className="font-medium">{getCredentialLabel(key)}</div>

                                {isSensitive ? (

                                  <div className="flex items-center gap-2 mt-1">

                                    {isRevealed ? (

                                      isHtml ? (

                                        <div

                                          className="text-sm bg-gray-900/50 px-3 py-2 rounded-lg border border-gray-700/50"

                                          dangerouslySetInnerHTML={{ __html: value }}

                                        />

                                      ) : (

                                        <code className="text-sm font-mono bg-gray-900/50 px-3 py-1 rounded-lg">

                                          {value}

                                        </code>

                                      )

                                    ) : (

                                      <div className="flex items-center gap-2">

                                        <div className="h-6 w-32 bg-gray-800 rounded-lg"></div>

                                        <button

                                          onClick={() => handleReveal(detail.productId, key)}

                                          className="px-3 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center gap-1"

                                        >

                                          <Eye className="w-3 h-3" />

                                          Reveal

                                        </button>

                                      </div>

                                    )}

                                  </div>

                                ) : (

                                  isHtml ? (

                                    <div

                                      className="text-sm bg-gray-900/50 px-3 py-2 rounded-lg border border-gray-700/50 mt-1"

                                      dangerouslySetInnerHTML={{ __html: value }}

                                    />

                                  ) : (

                                    <code className="text-sm font-mono bg-gray-900/50 px-3 py-1 rounded-lg mt-1 block">

                                      {value}

                                    </code>

                                  )

                                )}

                              </div>

                            </div>



                            <div className="flex items-center gap-2 mt-1">

                              <button

                                onClick={() => handleCopy(value, detail.productId, key)}

                                className={`p-2 rounded-lg border transition-all ${isCopied

                                  ? 'bg-green-500/20 border-green-500/30 text-green-400'

                                  : 'bg-gray-800/50 border-gray-700/50 hover:bg-gray-800 hover:border-gray-600'

                                  }`}

                                title={isCopied ? 'Copied!' : 'Copy'}

                              >

                                {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}

                              </button>



                              {(key.toLowerCase() === 'url' || key.toLowerCase() === 'link') && (

                                <a

                                  href={value.startsWith('http') ? value : `https://${value}`}

                                  target="_blank"

                                  rel="noopener noreferrer"

                                  className="p-2 rounded-lg bg-blue-500/20 border border-blue-500/30 hover:bg-blue-600/30 transition-colors"

                                  title="Open Link"

                                >

                                  <ExternalLink className="w-4 h-4 text-blue-400" />

                                </a>

                              )}

                            </div>

                          </div>

                        );

                      })}

                    </div>



                    {/* Quick Actions */}

                    <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-700/30">

                      <button

                        onClick={() => {

                          const content = Object.entries(detail.credentials || {})

                            .map(([key, value]) => `${getCredentialLabel(key)}: ${value}`)

                            .join('\n');

                          navigator.clipboard.writeText(content);

                          toast.success(`${detail.productName} credentials copied!`);

                        }}

                        className="px-3 py-1.5 text-xs bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center gap-1"

                      >

                        <Copy className="w-3 h-3" />

                        Copy All

                      </button>

                      <button

                        onClick={() => {

                          const content = `Product: ${detail.productName}\n` +

                            Object.entries(detail.credentials || {})

                              .map(([key, value]) => `${getCredentialLabel(key)}: ${value}`)

                              .join('\n');



                          const blob = new Blob([content], { type: 'text/plain' });

                          const url = URL.createObjectURL(blob);

                          const a = document.createElement('a');

                          a.href = url;

                          a.download = `${detail.productName.replace(/[^a-z0-9]/gi, '_')}_credentials.txt`;

                          document.body.appendChild(a);

                          a.click();

                          document.body.removeChild(a);

                          URL.revokeObjectURL(url);



                          toast.success('Downloaded as text file!');

                        }}

                        className="px-3 py-1.5 text-xs bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 hover:border-blue-500/50 rounded-lg flex items-center gap-1"

                      >

                        <Download className="w-3 h-3" />

                        Save File

                      </button>

                    </div>

                  </motion.div>

                ))}

              </div>



              {filteredDetails.length === 0 && (

                <div className="text-center py-12">

                  <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />

                  <p className="text-gray-400">No items in this category</p>

                </div>

              )}

            </div>



            {/* Footer Actions */}

            <div className="p-6 border-t border-gray-700/50 bg-gradient-to-t from-gray-900/50 to-transparent">

              <div className="flex flex-col sm:flex-row gap-3">

                <button

                  onClick={onClose}

                  className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl font-medium transition-colors"

                >

                  Close

                </button>



                <button

                  onClick={downloadAll}

                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90 rounded-xl font-bold flex items-center justify-center gap-2"

                >

                  <Download className="w-5 h-5" />

                  Download All Credentials

                </button>



                <button

                  onClick={() => {

                    if (navigator.share) {

                      navigator.share({

                        title: 'My Digital Purchase',

                        text: `I just purchased ${deliveryDetails.length} digital product${deliveryDetails.length !== 1 ? 's' : ''}!`,

                        url: window.location.href

                      });

                    } else {

                      navigator.clipboard.writeText(window.location.href);

                      toast.success('Link copied to clipboard!');

                    }

                  }}

                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 rounded-xl font-bold flex items-center justify-center gap-2"

                >

                  <Share2 className="w-5 h-5" />

                  Share

                </button>

              </div>



              <p className="text-xs text-center text-gray-500 mt-4">

                ⚠️ This page will expire in {formatTime(timeRemaining)}. Save your credentials now.

              </p>

            </div>



            {/* Close Button */}

            <button

              onClick={onClose}

              className="absolute top-4 right-4 p-2 hover:bg-gray-800/50 rounded-lg transition-colors"

            >

              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />

              </svg>

            </button>

          </motion.div>

        </div>

      </div>

    </AnimatePresence>

  );

};



export default DeliveryModal;
