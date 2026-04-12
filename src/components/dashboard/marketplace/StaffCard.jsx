import React from 'react';
import { User, MapPin, DollarSign, Clock, Star, Award, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const StaffCard = ({ profile, onView }) => {
    const getExperienceColor = (level) => {
        switch (level) {
            case 'advanced': return { bg: 'bg-gradient-to-br from-purple-100 to-pink-100', text: 'text-purple-700', border: 'border-purple-200' };
            case 'intermediate': return { bg: 'bg-gradient-to-br from-blue-100 to-cyan-100', text: 'text-blue-700', border: 'border-blue-200' };
            default: return { bg: 'bg-gradient-to-br from-gray-100 to-gray-200', text: 'text-gray-700', border: 'border-gray-200' };
        }
    };
    
    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return { bg: 'bg-gradient-to-r from-green-500 to-emerald-500', text: 'Open' };
            case 'busy': return { bg: 'bg-gradient-to-r from-orange-500 to-amber-500', text: 'Busy' };
            default: return { bg: 'bg-gradient-to-r from-gray-500 to-gray-600', text: 'Not Looking' };
        }
    };
    
    const expColor = getExperienceColor(profile.experienceLevel);
    const statusColor = getStatusColor(profile.status);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ duration: 0.3 }}
            className="relative group"
        >
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-500"></div>
            
            <div
                className="relative bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col h-full"
                onClick={() => onView(profile)}
            >
                {/* Status Badge */}
                <div className="absolute top-4 right-4 z-10">
                    <span className={`px-3 py-1 ${statusColor.bg} text-white text-xs font-bold rounded-full shadow-lg`}>
                        {statusColor.text}
                    </span>
                </div>

                {/* Avatar & Header */}
                <div className="relative pt-8 pb-4 px-6">
                    <div className="absolute -top-6 left-6">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-xl">
                                {profile.fullName.charAt(0)}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full border-2 border-white flex items-center justify-center">
                                <Award className="w-3 h-3 text-yellow-500" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="pt-6">
                        <h3 className="font-bold text-gray-900 text-lg mb-1 line-clamp-1">{profile.fullName}</h3>
                        <div className="flex items-center text-gray-500 text-sm gap-2 mb-3">
                            <MapPin className="w-4 h-4" />
                            <span>{profile.country || 'Remote'}</span>
                        </div>
                        
                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${expColor.bg} border ${expColor.border} ${expColor.text} text-sm font-medium`}>
                            {profile.experienceLevel === 'beginner' ? '🚀 Beginner' :
                             profile.experienceLevel === 'intermediate' ? '⚡ Intermediate' : '🏆 Expert'}
                        </div>
                    </div>
                </div>

                {/* Skills */}
                <div className="px-6 pb-4">
                    <div className="flex flex-wrap gap-2">
                        {profile.skills.slice(0, 3).map((skill, i) => (
                            <span
                                key={i}
                                className="px-2.5 py-1.5 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 text-xs font-medium rounded-lg border border-gray-200 flex items-center gap-1"
                            >
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                {skill}
                            </span>
                        ))}
                        {profile.skills.length > 3 && (
                            <span className="px-2.5 py-1.5 bg-gray-100 text-gray-400 text-xs rounded-lg">
                                +{profile.skills.length - 3}
                            </span>
                        )}
                    </div>
                </div>

                {/* Details */}
                <div className="px-6 pb-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                            <DollarSign className="w-4 h-4 text-green-500" />
                            <span>Rate</span>
                        </div>
                        <span className="font-bold text-gray-900">
                            ${profile.expectedSalary.amount}
                            <span className="text-xs font-medium text-gray-500 ml-1">
                                /{profile.expectedSalary.frequency === 'monthly' ? 'mo' : profile.expectedSalary.frequency.charAt(0)}
                            </span>
                        </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                            <Clock className="w-4 h-4 text-orange-500" />
                            <span>Work Type</span>
                        </div>
                        <span className="font-medium text-gray-900 capitalize">
                            {profile.workTypePreference.replace('-', ' ')}
                        </span>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200 mt-auto">
                    <button className="w-full py-3 bg-white text-gray-900 font-bold rounded-xl border-2 border-gray-300 hover:border-purple-500 hover:bg-purple-50 hover:text-purple-700 transition-all duration-300 group flex items-center justify-center gap-2">
                        <span>View Profile</span>
                        <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default StaffCard;
