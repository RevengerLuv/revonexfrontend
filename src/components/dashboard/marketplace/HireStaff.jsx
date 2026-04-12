import React, { useState, useEffect } from 'react';
import { Search, Filter, Briefcase, User, Users, Target } from 'lucide-react';
import api from '../../../services/api';
import StaffCard from './StaffCard';
import StaffProfileModal from './StaffProfileModal';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../pages/Dashboard';
import { toast } from 'react-hot-toast';

const HireStaff = ({ selectedStore }) => {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedProfile, setSelectedProfile] = useState(null);
    const [stats, setStats] = useState({ total: 0, available: 0 });

    const [filters, setFilters] = useState({
        skill: '',
        experienceLevel: '',
        status: 'open',
        minSalary: '',
        maxSalary: ''
    });

    useEffect(() => {
        fetchProfiles();
    }, [filters.status, filters.experienceLevel]);

    const fetchProfiles = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            Object.keys(filters).forEach(key => {
                if (filters[key]) params.append(key, filters[key]);
            });

            const res = await api.get(`/api/marketplace/search?${params.toString()}`);
            setProfiles(res.data);
            
            // Calculate stats
            const total = res.data.length;
            const available = res.data.filter(p => p.status === 'open').length;
            setStats({ total, available });
        } catch (error) {
            console.error('Error fetching staff:', error);
            toast.error('Failed to load profiles');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchProfiles();
    };

    const clearFilters = () => {
        setFilters({
            skill: '',
            experienceLevel: '',
            status: 'open',
            minSalary: '',
            maxSalary: ''
        });
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Hire Talent</h1>
                        <p className="text-gray-600 mt-2">Find skilled professionals for your store</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-4">
                        {!selectedStore && (
                            <div className="flex items-center gap-3 px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                                <Target className="w-5 h-5 text-yellow-600" />
                                <div>
                                    <p className="text-sm font-medium text-yellow-800">Select a store to hire</p>
                                    <p className="text-xs text-yellow-600">Choose a store from the sidebar</p>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex items-center gap-4">
                            <div className="text-center px-4 py-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                                <p className="text-xs text-gray-500">Total Talent</p>
                            </div>
                            <div className="text-center px-4 py-2 bg-green-50 rounded-xl border border-green-200">
                                <p className="text-2xl font-bold text-green-700">{stats.available}</p>
                                <p className="text-xs text-green-600">Available</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
            </div>

            {/* Search & Filters */}
            <div className="mb-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Search className="w-6 h-6 text-blue-600" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Find Your Perfect Match</h2>
                    </div>
                    
                    <form onSubmit={handleSearch} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Skill / Keyword</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="React, Support, Marketing..."
                                        className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                        value={filters.skill}
                                        onChange={(e) => setFilters(prev => ({ ...prev, skill: e.target.value }))}
                                    />
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Experience Level</label>
                                <select
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                    value={filters.experienceLevel}
                                    onChange={(e) => setFilters(prev => ({ ...prev, experienceLevel: e.target.value }))}
                                >
                                    <option value="">All Levels</option>
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Availability</label>
                                <select
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                    value={filters.status}
                                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                                >
                                    <option value="open">Open To Work</option>
                                    <option value="busy">Currently Busy</option>
                                    <option value="">All Statuses</option>
                                </select>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Salary Range</label>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        className="w-1/2 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                        value={filters.minSalary}
                                        onChange={(e) => setFilters(prev => ({ ...prev, minSalary: e.target.value }))}
                                    />
                                    <input
                                        type="number"
                                        placeholder="Max"
                                        className="w-1/2 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                        value={filters.maxSalary}
                                        onChange={(e) => setFilters(prev => ({ ...prev, maxSalary: e.target.value }))}
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                            >
                                Clear Filters
                            </button>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-xl hover:scale-[1.02] transition-all flex items-center gap-2"
                                >
                                    <Search className="w-5 h-5" />
                                    Search Talent
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* Results Grid */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                    <p className="text-gray-600 font-medium">Finding amazing talent...</p>
                    <p className="text-gray-400 text-sm">This may take a moment</p>
                </div>
            ) : profiles.length > 0 ? (
                <>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-gray-900">
                            Found <span className="text-blue-600">{profiles.length}</span> Professionals
                        </h3>
                        <p className="text-gray-500 text-sm">
                            Showing {profiles.length} of {stats.total} results
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {profiles.map(profile => (
                            <StaffCard
                                key={profile._id}
                                profile={profile}
                                onView={setSelectedProfile}
                            />
                        ))}
                    </div>
                </>
            ) : (
                <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-2xl border-2 border-dashed border-gray-300">
                    <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <Users className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">No matches found</h3>
                    <p className="text-gray-600 max-w-md mx-auto mb-6">
                        Try adjusting your search filters or broaden your criteria
                    </p>
                    <button
                        onClick={clearFilters}
                        className="px-6 py-3 bg-gradient-to-r from-gray-700 to-gray-900 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                    >
                        Clear All Filters
                    </button>
                </div>
            )}

            {/* Profile Modal */}
            <StaffProfileModal
                profile={selectedProfile}
                storeId={selectedStore?._id}
                onClose={() => setSelectedProfile(null)}
            />
        </div>
    );
};

export default HireStaff;
