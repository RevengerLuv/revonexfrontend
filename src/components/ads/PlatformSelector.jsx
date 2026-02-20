import React from 'react';
import { Facebook, Instagram } from 'lucide-react';

const PlatformSelector = ({ formData, setFormData, nextStep }) => {
    const platforms = [
        {
            id: 'facebook',
            name: 'Facebook',
            icon: Facebook,
            color: 'blue',
            description: 'Reach billions on the world\'s largest social network'
        },
        {
            id: 'instagram',
            name: 'Instagram',
            icon: Instagram,
            color: 'pink',
            description: 'Engage with visual-focused audiences'
        },
        {
            id: 'both',
            name: 'Both Platforms',
            icon: null,
            color: 'purple',
            description: 'Maximum reach across Facebook & Instagram'
        }
    ];

    const colorClasses = {
        blue: {
            border: 'border-blue-500',
            bg: 'bg-blue-50',
            text: 'text-blue-600',
            hover: 'hover:border-blue-400'
        },
        pink: {
            border: 'border-pink-500',
            bg: 'bg-pink-50',
            text: 'text-pink-600',
            hover: 'hover:border-pink-400'
        },
        purple: {
            border: 'border-purple-500',
            bg: 'bg-purple-50',
            text: 'text-purple-600',
            hover: 'hover:border-purple-400'
        }
    };

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Platform</h2>
                <p className="text-gray-600">Where do you want to run your ads?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {platforms.map((platform) => {
                    const colors = colorClasses[platform.color];
                    const isSelected = formData.platform === platform.id;
                    const Icon = platform.icon;

                    return (
                        <div
                            key={platform.id}
                            onClick={() => setFormData({ ...formData, platform: platform.id })}
                            className={`
                                cursor-pointer p-8 rounded-2xl border-2 transition-all duration-200
                                ${isSelected
                                    ? `${colors.border} ${colors.bg} shadow-lg scale-105`
                                    : `border-gray-200 bg-white ${colors.hover} hover:shadow-md`
                                }
                            `}
                        >
                            <div className="text-center">
                                {Icon && (
                                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${colors.bg} mb-4`}>
                                        <Icon className={`w-8 h-8 ${colors.text}`} />
                                    </div>
                                )}
                                {platform.id === 'both' && (
                                    <div className="flex items-center justify-center gap-2 mb-4">
                                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50">
                                            <Facebook className="w-6 h-6 text-blue-600" />
                                        </div>
                                        <span className="text-gray-400">+</span>
                                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pink-50">
                                            <Instagram className="w-6 h-6 text-pink-600" />
                                        </div>
                                    </div>
                                )}

                                <h3 className="text-xl font-bold text-gray-900 mb-2">{platform.name}</h3>
                                <p className="text-sm text-gray-600">{platform.description}</p>

                                {isSelected && (
                                    <div className="mt-4">
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${colors.bg} ${colors.text}`}>
                                            Selected
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end pt-4">
                <button
                    onClick={nextStep}
                    disabled={!formData.platform}
                    className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                    Continue
                </button>
            </div>
        </div>
    );
};

export default PlatformSelector;
