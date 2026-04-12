import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';
import { Save, User, Briefcase, DollarSign, Clock, Globe, Award, Link as LinkIcon, MapPin, Calendar } from 'lucide-react';

const ApplyStaff = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        country: '',
        timezone: '',
        languages: [],
        skills: [],
        experienceLevel: 'beginner',
        experienceText: '',
        portfolioLinks: [],
        availability: '',
        workingDays: '',
        workTypePreference: 'part-time',
        expectedSalary: {
            amount: 0,
            currency: 'USD',
            frequency: 'monthly'
        },
        bio: '',
        status: 'open'
    });

    const [skillInput, setSkillInput] = useState('');
    const [languageInput, setLanguageInput] = useState('');
    const [linkInput, setLinkInput] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/marketplace/profile/me');
            if (res.data) {
                setFormData(prev => ({
                    ...prev,
                    ...res.data,
                    expectedSalary: { ...prev.expectedSalary, ...res.data.expectedSalary }
                }));
            } else {
                setFormData(prev => ({
                    ...prev,
                    fullName: user?.name || '',
                }));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const addArrayItem = (field, value, setter, inputSetter) => {
        if (!value.trim()) return;
        setFormData(prev => ({
            ...prev,
            [field]: [...prev[field], value.trim()]
        }));
        inputSetter('');
    };

    const removeArrayItem = (field, index) => {
        setFormData(prev => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await api.post('/api/marketplace/profile', formData);
            toast.success('Profile saved successfully!');
            setFormData(prev => ({ ...prev, ...res.data }));
        } catch (error) {
            console.error('Error saving profile:', error);
            toast.error('Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Staff Profile</h1>
                        <p className="text-gray-600 mt-2">Create your professional profile to attract employers</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${formData.status === 'open' ? 'bg-green-50 text-green-700 border-green-200' :
                                formData.status === 'busy' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                    'bg-gray-100 text-gray-700 border-gray-300'
                            }`}>
                            {formData.status === 'open' ? '🟢 Open to Work' :
                                formData.status === 'busy' ? '🟠 Busy' : '⚫ Not Looking'}
                        </span>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
                        >
                            <option value="open">Open to Work</option>
                            <option value="busy">Busy / Hired</option>
                            <option value="not-looking">Not Looking</option>
                        </select>
                    </div>
                </div>
                <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Info */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-white">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <User className="w-6 h-6 text-purple-600" />
                            </div>
                            Basic Information
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Full Name *</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Country</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        name="country"
                                        value={formData.country}
                                        onChange={handleChange}
                                        className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                        placeholder="e.g. United States"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Timezone</label>
                                <div className="relative">
                                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        name="timezone"
                                        value={formData.timezone}
                                        onChange={handleChange}
                                        className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                        placeholder="e.g. UTC-5"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Languages</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={languageInput}
                                        onChange={(e) => setLanguageInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addArrayItem('languages', languageInput, setFormData, setLanguageInput))}
                                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                        placeholder="Add a language"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => addArrayItem('languages', languageInput, setFormData, setLanguageInput)}
                                        className="px-4 py-3 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition-colors font-semibold"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {formData.languages.map((lang, i) => (
                                        <span
                                            key={i}
                                            className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                                        >
                                            {lang}
                                            <button
                                                type="button"
                                                onClick={() => removeArrayItem('languages', i)}
                                                className="text-blue-400 hover:text-blue-600 transition-colors"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Professional Details */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Briefcase className="w-6 h-6 text-blue-600" />
                            </div>
                            Professional Details
                        </h2>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">Skills</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addArrayItem('skills', skillInput, setFormData, setSkillInput))}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                    placeholder="e.g. React, Customer Support, Marketing"
                                />
                                <button
                                    type="button"
                                    onClick={() => addArrayItem('skills', skillInput, setFormData, setSkillInput)}
                                    className="px-4 py-3 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition-colors font-semibold"
                                >
                                    Add
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-3">
                                {formData.skills.map((skill, i) => (
                                    <span
                                        key={i}
                                        className="inline-flex items-center gap-2 px-3 py-2 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium"
                                    >
                                        {skill}
                                        <button
                                            type="button"
                                            onClick={() => removeArrayItem('skills', i)}
                                            className="text-purple-400 hover:text-purple-600 transition-colors"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Experience Level</label>
                                <select
                                    name="experienceLevel"
                                    value={formData.experienceLevel}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                >
                                    <option value="beginner">Beginner (0-6 months)</option>
                                    <option value="intermediate">Intermediate (6-18 months)</option>
                                    <option value="advanced">Advanced (2+ years)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Portfolio Links</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={linkInput}
                                        onChange={(e) => setLinkInput(e.target.value)}
                                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                        placeholder="https://yourportfolio.com"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => addArrayItem('portfolioLinks', linkInput, setFormData, setLinkInput)}
                                        className="px-4 py-3 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition-colors font-semibold"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex flex-col gap-2 mt-3">
                                    {formData.portfolioLinks.map((link, i) => (
                                        <div key={i} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
                                            <a href={link.startsWith('http') ? link : `https://${link}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 transition-colors truncate text-sm flex items-center gap-2">
                                                <LinkIcon className="w-4 h-4" />
                                                {link}
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => removeArrayItem('portfolioLinks', i)}
                                                className="text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">Work Experience</label>
                            <textarea
                                name="experienceText"
                                value={formData.experienceText}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                placeholder="Describe your previous roles, responsibilities, and achievements..."
                            />
                        </div>
                    </div>
                </div>

                {/* Work Preferences */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-green-50 to-white">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Calendar className="w-6 h-6 text-green-600" />
                            </div>
                            Work Preferences
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Availability</label>
                                <input
                                    type="text"
                                    name="availability"
                                    value={formData.availability}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                    placeholder="e.g. 40 hours/week"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Working Days</label>
                                <input
                                    type="text"
                                    name="workingDays"
                                    value={formData.workingDays}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                    placeholder="e.g. Monday - Friday"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Work Type</label>
                                <select
                                    name="workTypePreference"
                                    value={formData.workTypePreference}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                >
                                    <option value="full-time">Full Time</option>
                                    <option value="part-time">Part Time</option>
                                    <option value="per-task">Per Task</option>
                                    <option value="commission">Commission Based</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Salary Expectation</label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input
                                            type="number"
                                            name="expectedSalary.amount"
                                            value={formData.expectedSalary.amount}
                                            onChange={handleChange}
                                            className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                            placeholder="0"
                                        />
                                    </div>
                                    <select
                                        name="expectedSalary.frequency"
                                        value={formData.expectedSalary.frequency}
                                        onChange={handleChange}
                                        className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                    >
                                        <option value="monthly">Monthly</option>
                                        <option value="hourly">Hourly</option>
                                        <option value="per-task">Per Task</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* About */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-pink-50 to-white">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <div className="p-2 bg-pink-100 rounded-lg">
                                <User className="w-6 h-6 text-pink-600" />
                            </div>
                            About You
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">Bio</label>
                            <textarea
                                name="bio"
                                value={formData.bio}
                                onChange={handleChange}
                                rows={5}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-purple-500 transition-all"
                                placeholder="Tell potential employers about yourself, your strengths, and why you'd be a great fit..."
                            />
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-6">
                    <button
                        type="submit"
                        disabled={saving}
                        className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity"></div>
                        {saving ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="w-5 h-5" />
                                Save Profile
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ApplyStaff;
