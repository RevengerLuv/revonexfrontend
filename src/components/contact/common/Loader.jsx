import React from 'react';

const Loader = () => {
  return (
    <div className="flex justify-center items-center h-screen bg-black">
      <div className="relative">
        {/* Holographic rings */}
        <div className="relative">
          {[1, 2, 3].map((ring) => (
            <div
              key={ring}
              className="absolute border-2 border-transparent rounded-full animate-spin"
              style={{
                height: `${ring * 32}px`,
                width: `${ring * 32}px`,
                borderImage: 'linear-gradient(45deg, #667eea, #764ba2, #f093fb) 1',
                animationDuration: `${3 - ring * 0.8}s`,
                animationDirection: ring % 2 === 0 ? 'reverse' : 'normal',
                top: `-${ring * 16}px`,
                left: `-${ring * 16}px`,
              }}
            />
          ))}
        </div>
        
        {/* Center crystal */}
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm rounded-xl rotate-45 transform animate-pulse"></div>
          <div className="absolute inset-2 bg-gradient-to-br from-blue-400/30 to-purple-400/30 backdrop-blur-sm rounded-lg rotate-45 transform animate-pulse-delay"></div>
          <div className="absolute inset-4 bg-gradient-to-br from-white/10 to-transparent rounded rotate-45 transform"></div>
        </div>
        
        {/* Glowing text */}
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
          <div className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-sm font-light tracking-[0.5em] animate-glow">
            Loading Your Empire 👑...
          </div>
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto mt-2 animate-width"></div>
        </div>
      </div>
    </div>
  );
};

export default Loader;