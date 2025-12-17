import React from 'react';

const ModeSwitch = ({ mode, onModeChange }) => {
    return (
        <div className="mode-switcher">
            <button
                className={`mode-btn ${mode === 'app' ? 'active' : ''}`}
                onClick={() => onModeChange('app')}
            >
                <span>📱</span>
                App
            </button>
            <button
                className={`mode-btn ${mode === 'kiosk' ? 'active' : ''}`}
                onClick={() => onModeChange('kiosk')}
            >
                <span>🖥️</span>
                Kiosk
            </button>
        </div>
    );
};

export default ModeSwitch;
