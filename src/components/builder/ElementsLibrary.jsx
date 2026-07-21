import React from 'react';
import { motion } from 'framer-motion';
import {
    Type, Image as ImageIcon, Layout, Box,
    ShoppingBag, List
} from 'lucide-react';

const ElementCard = ({ type, icon: Icon, label, onDragStart, onDragEnd, onAdd }) => (
    <motion.div
        layout
        draggable
        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
        whileTap={{ scale: 0.98 }}
        onDragStart={(e) => onDragStart(e, type)}
        onDragEnd={onDragEnd}
        onClick={() => onAdd(type)}
        className="flex items-center gap-3 p-3 rounded-xl border border-gray-800 bg-gray-900/50 cursor-pointer hover:border-purple-500/30 transition-colors group"
    >
        <div className="p-2 rounded-lg bg-gray-800 group-hover:bg-purple-500/20 transition-colors">
            <Icon className="w-5 h-5 text-gray-400 group-hover:text-purple-400" />
        </div>
        <div className="flex-1">
            <span className="text-sm font-medium text-gray-300 block">{label}</span>
            <span className="text-[10px] text-gray-500">Click or drag</span>
        </div>
        <div className="opacity-0 group-hover:opacity-100 text-purple-500">
            +
        </div>
    </motion.div>
);

const ElementsLibrary = ({ onAddSection, onDragStart, onDragEnd }) => {
    const handleDragStart = (e, type) => {
        e.dataTransfer.setData('application/react-dnd', type);
        e.dataTransfer.setData('text/plain', type);
        e.dataTransfer.effectAllowed = 'copy';
        if (onDragStart) {
            onDragStart(type);
        }
    };

    const handleDragEnd = () => {
        if (onDragEnd) {
            onDragEnd();
        }
    };

    const handleAdd = (type) => {
        if (onAddSection) {
            onAddSection(type);
        }
    };

    const elements = [
        { type: 'hero', icon: Layout, label: 'Hero Section' },
        { type: 'product-grid', icon: ShoppingBag, label: 'Product Grid' },
        { type: 'features', icon: List, label: 'Features List' },
        { type: 'text', icon: Type, label: 'Text Block' },
        { type: 'image', icon: ImageIcon, label: 'Image / Banner' },
        { type: 'cart', icon: ShoppingBag, label: 'Cart Container' },
        { type: 'orders', icon: List, label: 'Orders Section' },
        { type: 'downloads', icon: Box, label: 'Downloads Block' },
        { type: 'custom-page', icon: Layout, label: 'Custom Page Content' },
        { type: 'footer', icon: Box, label: 'Footer' },
    ];

    return (
        <div className="h-full flex flex-col bg-gray-900 border-r border-gray-800 w-80">
            <div className="p-4 border-b border-gray-800">
                <h3 className="font-bold text-white">Components</h3>
                <p className="text-xs text-gray-500 mt-1">Click or drag elements to canvas</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
                {elements.map((el) => (
                    <ElementCard
                        key={el.type}
                        {...el}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                        onAdd={handleAdd}
                    />
                ))}

                <div className="mt-6 pt-6 border-t border-gray-800">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        Global Styles
                    </h4>
                    <p className="text-xs text-center text-gray-600 italic">
                        Select an element on preview to edit settings
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ElementsLibrary;
