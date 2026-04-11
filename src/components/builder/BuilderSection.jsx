import React, { createContext, useContext } from 'react';

// ── Builder Context ──────────────────────────────────────────────────────────
// Provides selectedSectionId to all BuilderSection instances without needing
// to thread the prop through every template file.
const BuilderContext = createContext({ selectedSectionId: null });

export const BuilderProvider = ({ selectedSectionId, children }) => (
  <BuilderContext.Provider value={{ selectedSectionId }}>
    {children}
  </BuilderContext.Provider>
);

const BuilderSection = ({
    id,
    type,
    isBuilder = false,
    children
}) => {
    // Skip wrapper entirely when not in builder mode
    if (!isBuilder) return children;

    const { selectedSectionId } = useContext(BuilderContext);
    const isSelected = selectedSectionId === id;

    const handleSelect = (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.parent.postMessage({
            type: 'SELECT_SECTION',
            payload: id
        }, '*');
    };

    return (
        <div
            data-builder-section={id}
            data-builder-type={type}
            onClickCapture={handleSelect}
            className={`relative group cursor-pointer transition-all duration-300 ${isSelected
                ? 'ring-4 ring-purple-500 ring-inset ring-offset-0 z-40'
                : 'hover:ring-2 hover:ring-purple-400/50 hover:ring-inset'
                }`}
        >
            {/* Overlay for selection and hover */}
            <div className={`absolute inset-0 pointer-events-none transition-colors duration-300 ${isSelected
                ? 'bg-purple-500/5'
                : 'group-hover:bg-purple-500/5'
                }`} />

            {/* Section Label */}
            <div className={`absolute top-0 left-0 bg-purple-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-br-lg opacity-0 transition-opacity z-50 ${isSelected ? 'opacity-100' : 'group-hover:opacity-100'
                }`}>
                {type.toUpperCase()}
            </div>

            {/* Selection indicators */}
            {isSelected && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-500 text-white text-[10px] px-2 py-1 rounded shadow-lg z-50 whitespace-nowrap">
                    Editing: {type}
                </div>
            )}

            {children}
        </div>
    );
};

export default BuilderSection;
