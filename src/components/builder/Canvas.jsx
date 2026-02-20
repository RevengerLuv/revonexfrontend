import React, { useRef } from 'react';
import { Reorder, motion } from 'framer-motion';
import { Trash2, GripVertical, Eye, EyeOff } from 'lucide-react';

const CanvasBlock = ({ block, isSelected, onSelect, onDelete, onUpdate }) => {
    return (
        <Reorder.Item
            value={block}
            id={block.id}
            className={`group relative rounded-xl border-2 transition-all ${isSelected
                    ? 'border-purple-500 bg-gray-900/50 z-10'
                    : 'border-transparent hover:border-gray-700 bg-gray-900/30'
                }`}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(block);
            }}
        >
            {/* Block Controls */}
            <div className={`absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 ${isSelected ? 'opacity-100' : ''}`}>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onUpdate(block.id, { isVisible: !block.isVisible });
                    }}
                    className="p-1.5 rounded-lg bg-gray-800 text-gray-400 hover:text-white"
                >
                    {block.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(block.id);
                    }}
                    className="p-1.5 rounded-lg bg-gray-800 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
                <div className="p-1.5 rounded-lg bg-gray-800 text-gray-400 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4" />
                </div>
            </div>

            {/* Block Preview Content */}
            <div className={`p-6 min-h-[100px] ${!block.isVisible ? 'opacity-50 grayscale' : ''}`}>
                {renderBlockPreview(block)}
            </div>

            {/* Selected Indicator */}
            {isSelected && (
                <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-purple-500 rounded-full" />
            )}
        </Reorder.Item>
    );
};

// Helper to render basic previews based on block type
const renderBlockPreview = (block) => {
    switch (block.type) {
        case 'hero':
            return (
                <div className="text-center py-12">
                    <h1 className="text-4xl font-bold text-white mb-4">{block.settings.heading || 'Hero Heading'}</h1>
                    <p className="text-gray-400 mb-8">{block.settings.subheading || 'Subheading goes here'}</p>
                    <button className="px-6 py-3 bg-blue-600 rounded-lg text-white">
                        {block.settings.buttonText || 'Call to Action'}
                    </button>
                </div>
            );
        case 'products':
            return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="aspect-square bg-gray-800 rounded-lg animate-pulse" />
                    ))}
                </div>
            );
        case 'text':
            return (
                <div className="prose prose-invert max-w-none">
                    <p>{block.settings.content || 'Add your text content here...'}</p>
                </div>
            );
        default:
            return (
                <div className="flex items-center justify-center h-24 text-gray-500 border-2 border-dashed border-gray-700 rounded-lg">
                    {block.type.charAt(0).toUpperCase() + block.type.slice(1)} Block
                </div>
            );
    }
};

const Canvas = ({ design, setDesign, selectedBlockId, setSelectedBlockId }) => {
    const handleDrop = (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('application/react-dnd');

        if (type) {
            const newBlock = {
                id: `block-${Date.now()}`,
                type,
                settings: {},
                isVisible: true
            };

            setDesign(prev => ({
                ...prev,
                layout: [...prev.layout, newBlock]
            }));
            setSelectedBlockId(newBlock.id);
        }
    };

    const handleDelete = (id) => {
        setDesign(prev => ({
            ...prev,
            layout: prev.layout.filter(l => l.id !== id)
        }));
        if (selectedBlockId === id) setSelectedBlockId(null);
    };

    const handleUpdate = (id, updates) => {
        setDesign(prev => ({
            ...prev,
            layout: prev.layout.map(l => l.id === id ? { ...l, ...updates } : l)
        }));
    };

    return (
        <div
            className="flex-1 overflow-y-auto bg-black p-8"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => setSelectedBlockId(null)}
        >
            <div className="max-w-4xl mx-auto min-h-[calc(100vh-4rem)] bg-gray-950 rounded-xl border border-gray-800 shadow-2xl overflow-hidden relative">
                <div className="absolute top-0 left-0 right-0 h-6 bg-gray-900 flex items-center gap-2 px-3 border-b border-gray-800">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                </div>

                <div className="mt-6 p-4">
                    <Reorder.Group
                        axis="y"
                        values={design.layout}
                        onReorder={(newLayout) => setDesign(prev => ({ ...prev, layout: newLayout }))}
                        className="space-y-4"
                    >
                        {design.layout.length === 0 ? (
                            <div className="h-64 flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-800 rounded-xl">
                                <p>Drag elements here to build your store</p>
                            </div>
                        ) : (
                            design.layout.map(block => (
                                <CanvasBlock
                                    key={block.id}
                                    block={block}
                                    isSelected={selectedBlockId === block.id}
                                    onSelect={(b) => setSelectedBlockId(b.id)}
                                    onDelete={handleDelete}
                                    onUpdate={handleUpdate}
                                />
                            ))
                        )}
                    </Reorder.Group>
                </div>
            </div>
        </div>
    );
};

export default Canvas;
