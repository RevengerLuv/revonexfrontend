import React, { useState } from 'react';
import { X, MapPin, DollarSign, Clock, Calendar, Globe, Briefcase, Award, Mail, Phone, ExternalLink, CheckCircle, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import HireRequestModal from './HireRequestModal';

const StaffProfileModal = ({ profile, storeId, onClose }) => {
    const [showHireModal, setShowHireModal] = useState(false);

    if (!profile) return null;

    const getStatusBadge = (status) => {
        switch (status) {
            case 'open': return { bg: 'bg-gradient-to-r from-green-500 to-emerald-500', text: 'Available for Work' };
            case 'busy': return { bg: 'bg-gradient-to-r from-orange-500 to-amber-500', text: 'Currently Busy' };
            default: return { bg: 'bg-gradient-to-r from-gray-500 to-gray-600', text: 'Not Looking' };
        }
    };

    const status = getStatusBadge(profile.status);

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-lg z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <div className="relative w-full max-w-6xl h-[90vh] flex flex-col">
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="bg-white rounded-3xl w-full h-full overflow-hidden shadow-2xl flex flex-col relative"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Header with gradient */}
                        <div className="relative h-56 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all z-10"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            
                            {/* Profile Image */}
                            <div className="absolute -bottom-16 left-10 z-10">
                                <div className="relative">
                                    <div className="w-36 h-36 rounded-2xl bg-gradient-to-br from-white to-gray-100 p-1.5 shadow-2xl">
                                        <div className="w-full h-full rounded-xl bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-5xl font-bold text-white">
                                            {profile.fullName.charAt(0)}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                                        <Award className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                            </div>
                            
                            {/* Status Badge */}
                            <div className="absolute bottom-6 right-10">
                                <span className={`px-6 py-3 ${status.bg} text-white font-bold rounded-xl shadow-lg flex items-center gap-2`}>
                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                    {status.text}
                                </span>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto pt-20 px-8 pb-8">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-8">
                                <div className="space-y-3">
                                    <h1 className="text-4xl font-bold text-gray-900">{profile.fullName}</h1>
                                    <div className="flex flex-wrap items-center gap-4 text-gray-600">
                                        <span className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                                            <MapPin className="w-5 h-5" /> {profile.country || 'Remote'}
                                        </span>
                                        <span className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                                            <Clock className="w-5 h-5" /> {profile.timezone || 'Flexible'}
                                        </span>
                                        <span className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                                            <Briefcase className="w-5 h-5" /> {profile.experienceLevel === 'beginner' ? 'Beginner' :
                                             profile.experienceLevel === 'intermediate' ? 'Intermediate' : 'Expert'}
                                        </span>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowHireModal(true)}
                                        disabled={!storeId || profile.status !== 'open'}
                                        className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-2xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        <Briefcase className="w-5 h-5" />
                                        Hire Now
                                    </button>
                                </div>
                            </div>

                            {!storeId && profile.status === 'open' && (
                                <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-yellow-100 rounded-lg">
                                            <Users className="w-5 h-5 text-yellow-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-yellow-800">Select a store to hire this talent</p>
                                            <p className="text-sm text-yellow-600">Choose from your stores in the sidebar</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left Column - Main Content */}
                                <div className="lg:col-span-2 space-y-8">
                                    {/* Bio */}
                                    {profile.bio && (
                                        <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200">
                                            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 rounded-lg">
                                                    <Users className="w-5 h-5 text-blue-600" />
                                                </div>
                                                About
                                            </h3>
                                            <p className="text-gray-600 leading-relaxed text-lg">{profile.bio}</p>
                                        </div>
                                    )}

                                    {/* Skills */}
                                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200">
                                        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                                            <div className="p-2 bg-green-100 rounded-lg">
                                                <CheckCircle className="w-5 h-5 text-green-600" />
                                            </div>
                                            Skills & Expertise
                                        </h3>
                                        <div className="flex flex-wrap gap-3">
                                            {profile.skills.map((skill, i) => (
                                                <span
                                                    key={i}
                                                    className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-xl font-medium border border-green-200 flex items-center gap-2"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Experience */}
                                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200">
                                        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                                            <div className="p-2 bg-purple-100 rounded-lg">
                                                <Award className="w-5 h-5 text-purple-600" />
                                            </div>
                                            Experience
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100">
                                                <div className="p-3 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg">
                                                    <Award className="w-6 h-6 text-purple-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-900 capitalize">{profile.experienceLevel} Level</h4>
                                                    <p className="text-gray-600 text-sm">
                                                        {profile.experienceLevel === 'beginner' ? '0-6 months experience' :
                                                         profile.experienceLevel === 'intermediate' ? '6-18 months experience' :
                                                         '2+ years experience'}
                                                    </p>
                                                </div>
                                            </div>
                                            {profile.experienceText && (
                                                <div className="p-4 bg-gray-50 rounded-xl">
                                                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{profile.experienceText}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - Sidebar */}
                                <div className="space-y-6">
                                    {/* Availability Card */}
                                    <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border border-gray-200 shadow-sm">
                                        <h4 className="font-bold text-gray-900 mb-6 text-lg border-b pb-3">Availability</h4>
                                        <div className="space-y-5">
                                            <div>
                                                <p className="text-sm text-gray-500 mb-1">Work Type</p>
                                                <p className="font-bold text-gray-900 text-lg capitalize">
                                                    {profile.workTypePreference.replace('-', ' ')}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500 mb-1">Working Days</p>
                                                <p className="font-bold text-gray-900 text-lg">
                                                    {profile.workingDays || 'Flexible'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500 mb-1">Daily Availability</p>
                                                <p className="font-bold text-gray-900 text-lg">
                                                    {profile.availability || 'Flexible hours'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Salary Card */}
                                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 shadow-sm">
                                        <h4 className="font-bold text-gray-900 mb-6 text-lg border-b pb-3">Salary Expectation</h4>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-3xl font-bold text-green-700">
                                                ${profile.expectedSalary.amount}
                                                <span className="text-sm font-medium text-green-600 uppercase">
                                                    /{profile.expectedSalary.frequency === 'monthly' ? 'month' : profile.expectedSalary.frequency}
                                                </span>
                                            </div>
                                            <div className="text-sm text-green-600">
                                                Negotiable based on scope and duration
                                            </div>
                                        </div>
                                    </div>

                                    {/* Portfolio Card */}
                                    {profile.portfolioLinks?.length > 0 && (
                                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-200 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-6 text-lg border-b pb-3">Portfolio</h4>
                                            <div className="space-y-3">
                                                {profile.portfolioLinks.map((link, i) => (
                                                    <a
                                                        key={i}
                                                        href={link.startsWith('http') ? link : `https://${link}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="group flex items-center justify-between p-3 bg-white rounded-xl border border-blue-100 hover:border-blue-300 transition-all"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-blue-100 rounded-lg">
                                                                <Globe className="w-4 h-4 text-blue-600" />
                                                            </div>
                                                            <span className="text-blue-600 font-medium truncate max-w-[200px]">
                                                                {link.replace(/^https?:\/\//, '')}
                                                            </span>
                                                        </div>
                                                        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Languages Card */}
                                    {profile.languages?.length > 0 && (
                                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-6 text-lg border-b pb-3">Languages</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {profile.languages.map((lang, i) => (
                                                    <span
                                                        key={i}
                                                        className="px-3 py-2 bg-white text-purple-700 rounded-lg font-medium border border-purple-200"
                                                    >
                                                        {lang}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>

            {/* Hire Modal */}
            {showHireModal && (
                <HireRequestModal
                    profile={profile}
                    storeId={storeId}
                    onClose={() => setShowHireModal(false)}
                />
            )}
        </AnimatePresence>
    );
};

export default StaffProfileModal;
