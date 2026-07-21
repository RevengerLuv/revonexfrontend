import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const PropertyField = ({ label, value: initialValue, onChange, type = 'text', rows = 1, placeholder = '' }) => {
    const [localValue, setLocalValue] = useState(initialValue || '');

    useEffect(() => {
        setLocalValue(initialValue || '');
    }, [initialValue]);

    const handleBlur = () => {
        if (localValue !== initialValue) {
            onChange(localValue);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && type !== 'textarea') {
            e.preventDefault();
            e.target.blur();
        }
    };

    return (
        <div>
            <label className="block text-sm text-gray-400 mb-1">{label}</label>
            {type === 'textarea' ? (
                <textarea
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    onBlur={handleBlur}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
                    rows={rows}
                    placeholder={placeholder}
                />
            ) : (
                <input
                    type={type}
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
                    placeholder={placeholder}
                />
            )}
        </div>
    );
};

const PropertiesPanel = ({ selectedBlock, onUpdate, onClose }) => {
    if (!selectedBlock) {
        return (
            <div className="h-full w-80 bg-gray-900 border-l border-gray-800 p-6 flex items-center justify-center text-center">
                <div>
                    <h3 className="text-gray-400 font-medium mb-2">No Selection</h3>
                    <p className="text-sm text-gray-500">Click on a block in the canvas to edit its properties</p>
                </div>
            </div>
        );
    }

    const handleChange = (key, value) => {
        onUpdate(selectedBlock.id, {
            settings: {
                ...selectedBlock.settings,
                [key]: value
            }
        });
    };

    return (
        <div className="h-full w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="font-bold text-white">Properties</h3>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={selectedBlock.isVisible !== false}
                            onChange={(e) => onUpdate(selectedBlock.id, { isVisible: e.target.checked })}
                            className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-xs text-gray-400">Visible</span>
                    </label>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <div className="space-y-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                        Content & Settings
                    </label>

                    {/* Common Fields */}
                    {['hero', 'product-grid', 'features', 'about', 'cart', 'orders', 'downloads', 'custom-page', 'navbar'].includes(selectedBlock.type) && (
                        <PropertyField
                            label="Title / Heading"
                            value={selectedBlock.settings.title}
                            onChange={(val) => handleChange('title', val)}
                        />
                    )}

                    {/* Cart Specific */}
                    {selectedBlock.type === 'cart' && (
                        <>
                            <PropertyField
                                label="Checkout Button Label"
                                value={selectedBlock.settings.checkoutText || 'Proceed to Pay'}
                                onChange={(val) => handleChange('checkoutText', val)}
                            />
                            <PropertyField
                                label="Empty Cart Message"
                                value={selectedBlock.settings.emptyText || 'Your cart is empty'}
                                onChange={(val) => handleChange('emptyText', val)}
                            />
                        </>
                    )}

                    {/* Orders Specific */}
                    {selectedBlock.type === 'orders' && (
                        <>
                            <PropertyField
                                label="Subtitle"
                                value={selectedBlock.settings.subtitle || 'Track and manage your order history'}
                                onChange={(val) => handleChange('subtitle', val)}
                            />
                            <PropertyField
                                label="Receipt Action Label"
                                value={selectedBlock.settings.receiptText || 'View Receipt'}
                                onChange={(val) => handleChange('receiptText', val)}
                            />
                        </>
                    )}

                    {/* Downloads Specific */}
                    {selectedBlock.type === 'downloads' && (
                        <>
                            <PropertyField
                                label="Subtitle"
                                value={selectedBlock.settings.subtitle || 'Access your purchased digital files'}
                                onChange={(val) => handleChange('subtitle', val)}
                            />
                            <PropertyField
                                label="License Badge Label"
                                value={selectedBlock.settings.licenseLabel || 'License Key'}
                                onChange={(val) => handleChange('licenseLabel', val)}
                            />
                        </>
                    )}

                    {/* Custom Page Specific */}
                    {(selectedBlock.type === 'custom-page' || selectedBlock.type === 'custom') && (
                        <>
                            <PropertyField
                                label="Page Subtitle / Info"
                                type="textarea"
                                rows={3}
                                value={selectedBlock.settings.subtitle}
                                onChange={(val) => handleChange('subtitle', val)}
                            />
                        </>
                    )}

                    {/* Navbar Specific */}
                    {selectedBlock.type === 'navbar' && (
                        <PropertyField
                            label="Announcement Banner"
                            value={selectedBlock.settings.announcement}
                            onChange={(val) => handleChange('announcement', val)}
                        />
                    )}

                    {/* Hero Specific */}
                    {selectedBlock.type === 'hero' && (
                        <>
                            <PropertyField
                                label="Subtitle"
                                type="textarea"
                                rows={3}
                                value={selectedBlock.settings.subtitle}
                                onChange={(val) => handleChange('subtitle', val)}
                            />
                            <PropertyField
                                label="Button Text"
                                value={selectedBlock.settings.buttonText}
                                onChange={(val) => handleChange('buttonText', val)}
                            />
                            <PropertyField
                                label="Background Image URL"
                                value={selectedBlock.settings.backgroundImage}
                                onChange={(val) => handleChange('backgroundImage', val)}
                            />
                        </>
                    )}

                    {/* About Specific */}
                    {selectedBlock.type === 'about' && (
                        <PropertyField
                            label="Description"
                            type="textarea"
                            rows={5}
                            value={selectedBlock.settings.description}
                            onChange={(val) => handleChange('description', val)}
                        />
                    )}

                    {/* Product Grid Specific */}
                    {selectedBlock.type === 'product-grid' && (
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Columns</label>
                            <select
                                value={selectedBlock.settings.columns || 4}
                                onChange={(e) => handleChange('columns', parseInt(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
                            >
                                <option value={2}>2 Columns</option>
                                <option value={3}>3 Columns</option>
                                <option value={4}>4 Columns</option>
                            </select>
                        </div>
                    )}

                    {/* Footer Specific */}
                    {selectedBlock.type === 'footer' && (
                        <PropertyField
                            label="Copyright Text"
                            value={selectedBlock.settings.copyright}
                            onChange={(val) => handleChange('copyright', val)}
                        />
                    )}
                </div>

                <div className="pt-6 border-t border-gray-800 space-y-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                        Appearance
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <PropertyField
                            label="Background"
                            type="color"
                            value={selectedBlock.settings.backgroundColor || '#ffffff'}
                            onChange={(val) => handleChange('backgroundColor', val)}
                        />
                        <PropertyField
                            label="Text Color"
                            type="color"
                            value={selectedBlock.settings.textColor || '#111827'}
                            onChange={(val) => handleChange('textColor', val)}
                        />
                    </div>

                    <div className="space-y-3">
                        <PropertyField
                            label="Corner Radius"
                            type="range"
                            min="0"
                            max="40"
                            value={selectedBlock.settings.borderRadius || 0}
                            onChange={(val) => handleChange('borderRadius', parseInt(val))}
                        />
                        <PropertyField
                            label="Vertical Padding"
                            type="range"
                            min="20"
                            max="200"
                            value={selectedBlock.settings.paddingY || 80}
                            onChange={(val) => handleChange('paddingY', parseInt(val))}
                        />

                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Font Weight</label>
                            <select
                                value={selectedBlock.settings.fontWeight || 'normal'}
                                onChange={(e) => handleChange('fontWeight', e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-500"
                            >
                                <option value="normal">Normal</option>
                                <option value="medium">Medium</option>
                                <option value="bold">Bold</option>
                                <option value="extra-bold">Extra Bold</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertiesPanel;
