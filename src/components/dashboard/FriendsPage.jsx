import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  Users, UserPlus, Mail, Check, X, Trash2, BarChart3,
  Search, Loader, ChevronRight, UserCheck, Clock, AlertCircle, RefreshCw
} from 'lucide-react';
import api from '../../services/api';

/**
 * FriendsPage Component
 * 
 * Three-section layout:
 * 1. Send Friend Request (email input)
 * 2. Pending Incoming Requests (accept/reject cards)
 * 3. Friends List (compare/remove actions)
 */
const FriendsPage = ({ onCompare }) => {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [respondingTo, setRespondingTo] = useState(null);
  const [removingFriend, setRemovingFriend] = useState(null);

  // Fetch pending requests
  const fetchPendingRequests = useCallback(async () => {
    try {
      setLoadingRequests(true);
      const response = await api.get('/api/friends/requests/pending');
      if (response.data.success) {
        setPendingRequests(response.data.requests);
      }
    } catch (error) {
      console.error('Failed to fetch pending requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  // Fetch friends list
  const fetchFriends = useCallback(async () => {
    try {
      setLoadingFriends(true);
      const response = await api.get('/api/friends/list');
      if (response.data.success) {
        setFriends(response.data.friends);
      }
    } catch (error) {
      console.error('Failed to fetch friends:', error);
    } finally {
      setLoadingFriends(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingRequests();
    fetchFriends();
  }, [fetchPendingRequests, fetchFriends]);

  // Send friend request
  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSending(true);
    try {
      const response = await api.post('/api/friends/request', { email: email.trim() });
      if (response.data.success) {
        toast.success(response.data.message);
        setEmail('');
      }
    } catch (error) {
      const msg = error.message || error.response?.data?.error || 'Failed to send request';
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  // Respond to request
  const handleRespond = async (requestId, action) => {
    setRespondingTo(requestId);
    try {
      const response = await api.post(`/api/friends/requests/${requestId}/respond`, { action });
      if (response.data.success) {
        toast.success(response.data.message);
        fetchPendingRequests();
        if (action === 'accept') fetchFriends();
      }
    } catch (error) {
      const msg = error.message || 'Failed to respond';
      toast.error(msg);
    } finally {
      setRespondingTo(null);
    }
  };

  // Remove friend
  const handleRemoveFriend = async (friendUserId, friendName) => {
    if (!window.confirm(`Are you sure you want to remove ${friendName} from your friends?`)) return;

    setRemovingFriend(friendUserId);
    try {
      const response = await api.delete(`/api/friends/${friendUserId}`);
      if (response.data.success) {
        toast.success('Friend removed');
        fetchFriends();
      }
    } catch (error) {
      toast.error('Failed to remove friend');
    } finally {
      setRemovingFriend(null);
    }
  };

  const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : '?');

  const avatarGradients = [
    'from-purple-500 to-pink-500',
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
    'from-rose-500 to-pink-500',
  ];

  const getGradient = (name) => {
    if (!name) return avatarGradients[0];
    const idx = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return avatarGradients[idx % avatarGradients.length];
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-8">
      {/* Page Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
          Friends
        </h1>
        <p className="text-gray-400 mt-1">Connect with fellow sellers and compare your business performance.</p>
      </motion.div>

      {/* ======================== SEND REQUEST SECTION ======================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-gray-900/40 to-gray-900/20 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <UserPlus className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Send Friend Request</h2>
            <p className="text-gray-400 text-sm">Enter the email of a Revonex user to connect.</p>
          </div>
        </div>

        <form onSubmit={handleSendRequest} className="flex gap-3">
          <div className="relative flex-1">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@gmail.com"
              className="w-full pl-12 pr-4 py-3 bg-gray-900/60 border border-gray-700/50 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30 transition-all"
              disabled={sending}
            />
          </div>
          <button
            type="submit"
            disabled={sending || !email.trim()}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold text-white hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap shadow-lg shadow-purple-500/20"
          >
            {sending ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span className="hidden sm:inline">Send Request</span>
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* ======================== PENDING REQUESTS SECTION ======================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-gray-900/40 to-gray-900/20 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Pending Requests</h2>
              <p className="text-gray-400 text-sm">Incoming friend requests awaiting your response.</p>
            </div>
          </div>
          {pendingRequests.length > 0 && (
            <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm font-bold border border-orange-500/30">
              {pendingRequests.length}
            </span>
          )}
        </div>

        {loadingRequests ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="w-6 h-6 text-gray-500 animate-spin" />
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-gray-800/50 flex items-center justify-center mx-auto mb-3">
              <Check className="w-8 h-8 text-gray-600" />
            </div>
            <p className="text-gray-500">No pending requests. You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {pendingRequests.map((request) => (
                <motion.div
                  key={request._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center justify-between p-4 bg-gray-800/30 border border-gray-700/30 rounded-xl hover:border-gray-600/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getGradient(request.sender.name)} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                      {getInitial(request.sender.name)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">{request.sender.name}</h4>
                      <p className="text-gray-400 text-sm">{request.sender.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRespond(request._id, 'accept')}
                      disabled={respondingTo === request._id}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-1 shadow-lg shadow-emerald-500/20"
                    >
                      {respondingTo === request._id ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Check className="w-4 h-4" /> Accept
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleRespond(request._id, 'reject')}
                      disabled={respondingTo === request._id}
                      className="px-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-gray-300 text-sm font-semibold hover:bg-red-600/20 hover:border-red-500/30 hover:text-red-400 transition-all disabled:opacity-50 flex items-center gap-1"
                    >
                      <X className="w-4 h-4" /> Decline
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* ======================== FRIENDS LIST SECTION ======================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-gray-900/40 to-gray-900/20 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">My Friends</h2>
              <p className="text-gray-400 text-sm">Your connected peers. Click Compare to see how you stack up.</p>
            </div>
          </div>
          <button
            onClick={() => { fetchFriends(); fetchPendingRequests(); }}
            className="p-2 rounded-lg bg-gray-800/50 border border-gray-700/30 text-gray-400 hover:text-white hover:border-gray-600/50 transition-all"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loadingFriends ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="w-6 h-6 text-gray-500 animate-spin" />
          </div>
        ) : friends.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600/10 to-pink-600/10 flex items-center justify-center mx-auto mb-4 border border-gray-800/50">
              <UserPlus className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-400 mb-1">No Friends Yet</h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              Send a friend request using the form above to start comparing your business stats!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AnimatePresence>
              {friends.map((friend, index) => (
                <motion.div
                  key={friend.userId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative p-4 bg-gray-800/20 border border-gray-700/30 rounded-xl hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${getGradient(friend.name)} flex items-center justify-center text-white font-bold shadow-lg`}>
                      {getInitial(friend.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white truncate">{friend.name}</h4>
                      <p className="text-gray-400 text-sm truncate">{friend.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onCompare && onCompare(friend.userId, friend.name)}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white text-sm font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
                    >
                      <BarChart3 className="w-4 h-4" />
                      Compare
                    </button>
                    <button
                      onClick={() => handleRemoveFriend(friend.userId, friend.name)}
                      disabled={removingFriend === friend.userId}
                      className="p-2.5 rounded-lg bg-gray-800/50 border border-gray-700/30 text-gray-500 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10 transition-all disabled:opacity-50"
                      title="Remove friend"
                    >
                      {removingFriend === friend.userId ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FriendsPage;
