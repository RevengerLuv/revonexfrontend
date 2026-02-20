// components/CouponsManagement.jsx

import React, { useState, useEffect } from 'react';

import { motion } from 'framer-motion';

import {

  Tag, Plus, Edit, Trash2, Copy, CheckCircle,

  XCircle, Calendar, DollarSign, Percent,

  RefreshCw, Search, Filter, Users, Package

} from 'lucide-react';

import axios from 'axios';

import { toast } from 'react-hot-toast';



const CouponsManagement = ({ store }) => {

  const [coupons, setCoupons] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');



  // New coupon form state

  const [newCoupon, setNewCoupon] = useState({

    code: '',

    name: '',
    description: '',

    discountType: 'percentage',

    discountValue: 10,

    minOrderAmount: '',

    maxDiscountAmount: '',

    usageLimit: '',

    validUntil: '',

    isActive: true

  });



  useEffect(() => {

    if (store) {
      fetchCoupons();

    }

  }, [store]);



  // Fix the fetchCoupons function - use correct endpoint

  const fetchCoupons = async () => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.get(

        `https://revonex-backend.onrender.com/api/coupons/stores/${store._id}/coupons`,

        {

          headers: {

            Authorization: `Bearer ${token}`

          }

        }

      );



      if (response.data.success) {
        setCoupons(response.data.data || []);

      }

    } catch (error) {

      console.error('Error fetching coupons:', error);

      // Fallback: Use empty array

      setCoupons([]);

    } finally {

      setLoading(false);

    }

  };



  const handleCreateCoupon = async () => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.post(

        'https://revonex-backend.onrender.com/api/coupons',

        {

          ...newCoupon,

          storeId: store._id

        },

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        toast.success('Coupon created successfully');

        setShowCreateModal(false);

        setNewCoupon({

          code: '',

          name: '',

          description: '',

          discountType: 'percentage',

          discountValue: 10,

          minOrderAmount: '',

          maxDiscountAmount: '',

          usageLimit: '',

          validUntil: '',

          isActive: true

        });

        fetchCoupons();

      }

    } catch (error) {

      toast.error(error.response?.data?.error || 'Failed to create coupon');

    }

  };



  const handleDeleteCoupon = async (couponId) => {

    if (!window.confirm('Are you sure you want to delete this coupon?')) return;



    try {

      const token = localStorage.getItem('token');

      const response = await axios.delete(

        `https://revonex-backend.onrender.com/api/coupons/${couponId}`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        toast.success('Coupon deleted successfully');

        fetchCoupons();

      }

    } catch (error) {

      toast.error('Failed to delete coupon');

    }

  };



  const copyCouponCode = (code) => {

    navigator.clipboard.writeText(code);

    toast.success('Coupon code copied to clipboard');

  };



  const filteredCoupons = coupons.filter(coupon => {

    const matchesSearch =

      coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||

      coupon.name.toLowerCase().includes(searchTerm.toLowerCase());



    const matchesStatus =

      statusFilter === 'all' ||

      (statusFilter === 'active' && coupon.isActive) ||

      (statusFilter === 'inactive' && !coupon.isActive);



    return matchesSearch && matchesStatus;

  });



  const isCouponActive = (coupon) => {

    if (!coupon.isActive) return false;



    if (coupon.validUntil) {

      return new Date() <= new Date(coupon.validUntil);

    }



    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {

      return false;

    }



    return true;

  };



  if (loading) {

    return (

      <div className="flex items-center justify-center h-64">

        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold">Coupons & Discounts</h1>

          <p className="text-gray-400">Create and manage discount coupons</p>

        </div>



        <button

          onClick={() => setShowCreateModal(true)}

          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"

        >

          <Plus className="w-4 h-4" />

          Create Coupon

        </button>

      </div>



      {/* Stats */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/10 border border-green-800/30 rounded-xl p-4">

          <div className="text-sm text-green-400">Active Coupons</div>

          <div className="text-2xl font-bold">

            {coupons.filter(c => isCouponActive(c)).length}

          </div>

        </div>



        <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/10 border border-blue-800/30 rounded-xl p-4">

          <div className="text-sm text-blue-400">Total Used</div>

          <div className="text-2xl font-bold">

            {coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0)}

          </div>

        </div>



        <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/10 border border-purple-800/30 rounded-xl p-4">

          <div className="text-sm text-purple-400">Average Discount</div>

          <div className="text-2xl font-bold">

            {coupons.length > 0

              ? `${(coupons.reduce((sum, c) => sum + c.discountValue, 0) / coupons.length).toFixed(1)}%`

              : '0%'

            }

          </div>

        </div>



        <div className="bg-gradient-to-br from-yellow-900/20 to-orange-900/10 border border-yellow-800/30 rounded-xl p-4">

          <div className="text-sm text-yellow-400">Expiring Soon</div>

          <div className="text-2xl font-bold">

            {coupons.filter(c => {

              if (!c.validUntil) return false;

              const daysUntil = (new Date(c.validUntil) - new Date()) / (1000 * 60 * 60 * 24);

              return daysUntil <= 7 && daysUntil > 0;

            }).length}

          </div>

        </div>

      </div>



      {/* Filters */}

      <div className="flex flex-col md:flex-row gap-4">

        <div className="flex-1">

          <div className="relative">

            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

            <input

              type="text"

              placeholder="Search coupons by code or name..."

              value={searchTerm}

              onChange={(e) => setSearchTerm(e.target.value)}

              className="w-full pl-10 pr-4 py-3 bg-gray-800/30 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

            />

          </div>

        </div>



        <div className="flex gap-2">

          {['all', 'active', 'inactive'].map(status => (

            <button

              key={status}

              onClick={() => setStatusFilter(status)}

              className={`px-4 py-2 rounded-xl transition-colors ${statusFilter === status

                ? 'bg-gradient-to-r from-purple-600 to-pink-600'

                : 'bg-gray-800/30 border border-gray-700/50 hover:border-gray-600'

                }`}

            >

              {status.charAt(0).toUpperCase() + status.slice(1)}

            </button>

          ))}

        </div>

      </div>



      {/* Coupons Table */}

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>

              <tr className="bg-gradient-to-r from-gray-900/50 to-transparent">

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Coupon Code</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Name</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Discount</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Usage</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Valid Until</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-800/30">

              {filteredCoupons.length > 0 ? (

                filteredCoupons.map((coupon) => (

                  <tr key={coupon._id} className="hover:bg-gray-800/10">

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-2">

                        <code className="font-mono bg-gray-800/50 px-2 py-1 rounded-lg">

                          {coupon.code}

                        </code>

                        <button

                          onClick={() => copyCouponCode(coupon.code)}

                          className="p-1 hover:bg-gray-800/30 rounded"

                          title="Copy code"

                        >

                          <Copy className="w-3 h-3" />

                        </button>

                      </div>

                    </td>

                    <td className="px-6 py-4">

                      <div className="font-medium">{coupon.name}</div>

                      {coupon.description && (

                        <div className="text-xs text-gray-500">{coupon.description}</div>

                      )}

                    </td>

                    <td className="px-6 py-4">

                      <div className="font-bold">

                        {coupon.discountType === 'percentage'

                          ? `${coupon.discountValue}%`

                          : `$${coupon.discountValue}`

                        }

                      </div>

                      {coupon.minOrderAmount && (

                        <div className="text-xs text-gray-500">

                          Min: ${coupon.minOrderAmount}

                        </div>

                      )}

                    </td>

                    <td className="px-6 py-4">

                      <div>

                        <div className="text-sm">

                          {coupon.usedCount || 0} / {coupon.usageLimit || '∞'}

                        </div>

                        <div className="w-24 h-1 bg-gray-800 rounded-full overflow-hidden mt-1">

                          <div

                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"

                            style={{

                              width: coupon.usageLimit

                                ? `${((coupon.usedCount || 0) / coupon.usageLimit) * 100}%`

                                : '0%'

                            }}

                          />

                        </div>

                      </div>

                    </td>

                    <td className="px-6 py-4">

                      <div className="text-sm">

                        {coupon.validUntil

                          ? new Date(coupon.validUntil).toLocaleDateString()

                          : 'No expiry'

                        }

                      </div>

                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-2">

                        <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${isCouponActive(coupon)

                          ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border border-green-500/30'

                          : 'bg-gradient-to-r from-red-500/20 to-rose-500/20 text-red-400 border border-red-500/30'

                          }`}>

                          {isCouponActive(coupon)

                            ? <><CheckCircle className="w-3 h-3" /> Active</>

                            : <><XCircle className="w-3 h-3" /> Inactive</>

                          }

                        </div>

                      </div>

                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-2">

                        <button

                          onClick={() => {

                            // Implement edit functionality

                            toast.success('Edit coupon: ' + coupon.code);

                          }}

                          className="p-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 border border-blue-500/20"

                        >

                          <Edit className="w-4 h-4" />

                        </button>

                        <button

                          onClick={() => handleDeleteCoupon(coupon._id)}

                          className="p-2 rounded-lg bg-gradient-to-r from-red-500/10 to-red-600/10 hover:from-red-500/20 hover:to-red-600/20 border border-red-500/20"

                        >

                          <Trash2 className="w-4 h-4" />

                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>

                  <td colSpan="7" className="px-6 py-12 text-center">

                    <div className="text-gray-500">

                      <Tag className="w-16 h-16 mx-auto mb-4 opacity-50" />

                      <p>No coupons found</p>

                      <button

                        onClick={() => setShowCreateModal(true)}

                        className="mt-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl hover:opacity-90"

                      >

                        Create Your First Coupon

                      </button>

                    </div>

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>



      {/* Create Coupon Modal */}

      {showCreateModal && (

        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-6">

              <div>

                <h3 className="text-xl font-bold">Create New Coupon</h3>

                <p className="text-gray-400 text-sm">Create discount codes for your customers</p>

              </div>

              <button

                onClick={() => setShowCreateModal(false)}

                className="p-2 rounded-lg hover:bg-gray-800"

              >

                ✕

              </button>

            </div>



            <div className="space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="block text-sm font-medium mb-2">Coupon Code *</label>

                  <input

                    type="text"

                    value={newCoupon.code}

                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}

                    placeholder="e.g., SAVE20"

                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                  />

                </div>



                <div>

                  <label className="block text-sm font-medium mb-2">Coupon Name *</label>

                  <input

                    type="text"

                    value={newCoupon.name}

                    onChange={(e) => setNewCoupon({ ...newCoupon, name: e.target.value })}

                    placeholder="e.g., Summer Sale 20% Off"

                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                  />

                </div>

              </div>



              <div>

                <label className="block text-sm font-medium mb-2">Description</label>

                <textarea

                  value={newCoupon.description}

                  onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}

                  placeholder="Describe this coupon..."

                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                  rows="2"

                />

              </div>



              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="block text-sm font-medium mb-2">Discount Type *</label>

                  <div className="flex gap-2">

                    <button

                      onClick={() => setNewCoupon({ ...newCoupon, discountType: 'percentage' })}

                      className={`flex-1 px-4 py-3 rounded-xl flex items-center justify-center gap-2 ${newCoupon.discountType === 'percentage'

                        ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/50'

                        : 'bg-gray-800/30 border border-gray-700/50'

                        }`}

                    >

                      <Percent className="w-4 h-4" />

                      Percentage

                    </button>

                    <button

                      onClick={() => setNewCoupon({ ...newCoupon, discountType: 'fixed' })}

                      className={`flex-1 px-4 py-3 rounded-xl flex items-center justify-center gap-2 ${newCoupon.discountType === 'fixed'

                        ? 'bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/50'

                        : 'bg-gray-800/30 border border-gray-700/50'

                        }`}

                    >

                      <DollarSign className="w-4 h-4" />

                      Fixed Amount

                    </button>

                  </div>

                </div>



                <div>

                  <label className="block text-sm font-medium mb-2">

                    Discount Value *

                  </label>

                  <div className="relative">

                    {newCoupon.discountType === 'percentage' && (

                      <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

                    )}

                    {newCoupon.discountType === 'fixed' && (

                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

                    )}

                    <input

                      type="number"

                      value={newCoupon.discountValue}

                      onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: parseFloat(e.target.value) })}

                      className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                      min="0"

                      step={newCoupon.discountType === 'percentage' ? 1 : 0.01}

                    />

                  </div>

                </div>

              </div>



              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="block text-sm font-medium mb-2">Minimum Order Amount</label>

                  <div className="relative">

                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

                    <input

                      type="number"

                      value={newCoupon.minOrderAmount}

                      onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}

                      placeholder="No minimum"

                      className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                      min="0"

                      step="0.01"

                    />

                  </div>

                </div>



                <div>

                  <label className="block text-sm font-medium mb-2">Maximum Discount Amount</label>

                  <div className="relative">

                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

                    <input

                      type="number"

                      value={newCoupon.maxDiscountAmount}

                      onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscountAmount: e.target.value })}

                      placeholder="No limit"

                      className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                      min="0"

                      step="0.01"

                    />

                  </div>

                </div>

              </div>



              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="block text-sm font-medium mb-2">Usage Limit</label>

                  <input

                    type="number"

                    value={newCoupon.usageLimit}

                    onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}

                    placeholder="Unlimited usage"

                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                    min="1"

                  />

                </div>



                <div>

                  <label className="block text-sm font-medium mb-2">Valid Until</label>

                  <input

                    type="datetime-local"

                    value={newCoupon.validUntil}

                    onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}

                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                  />

                </div>

              </div>



              <div className="flex items-center gap-3">

                <input

                  type="checkbox"

                  id="isActive"

                  checked={newCoupon.isActive}

                  onChange={(e) => setNewCoupon({ ...newCoupon, isActive: e.target.checked })}

                  className="w-4 h-4 rounded"

                />

                <label htmlFor="isActive" className="text-sm">

                  Activate coupon immediately

                </label>

              </div>



              <div className="flex gap-3 pt-4">

                <button

                  onClick={() => setShowCreateModal(false)}

                  className="flex-1 px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 transition-colors"

                >

                  Cancel

                </button>

                <button

                  onClick={handleCreateCoupon}

                  disabled={!newCoupon.code || !newCoupon.name || !newCoupon.discountValue}

                  className={`flex-1 px-6 py-3 rounded-xl font-semibold ${!newCoupon.code || !newCoupon.name || !newCoupon.discountValue

                    ? 'bg-gray-700 cursor-not-allowed'

                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90'

                    }`}

                >

                  Create Coupon

                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  );

};



export default CouponsManagement;