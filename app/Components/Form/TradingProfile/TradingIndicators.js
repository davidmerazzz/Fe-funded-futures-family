import React from 'react';
import Select from 'react-select';

const indicators = [
    { label: 'Average Directional Index', value: 'Average Directional Index' },
    { label: 'Average True Range', value: 'Average True Range' },
    { label: 'Bollinger Bands', value: 'Bollinger Bands' },
    { label: 'Convergence / Divergence', value: 'Convergence / Divergence' },
    { label: 'Exponential Moving Average', value: 'Exponential Moving Average' },
    { label: 'Fibonacci Retracements', value: 'Fibonacci Retracements' },
    { label: 'Keltner Channels', value: 'Keltner Channels' },
    { label: 'Market Profile', value: 'Market Profile' },
    { label: 'Moving Average', value: 'Moving Average' },
    { label: 'Parabolic SAR', value: 'Parabolic SAR' },

    { label: 'Pivot Points', value: 'Pivot Points' },
    { label: 'Price Channels', value: 'Price Channels' },
    { label: 'Relative Strength Index', value: 'Relative Strength Index' },
    { label: 'Secondary Market Overlays', value: 'Secondary Market Overlays' },
    { label: 'Simple Moving Averages', value: 'Simple Moving Averages' },

    { label: 'Stochastic RSI', value: 'Stochastic RSI' },
    { label: 'Stochastics (fast, full, slow)', value: 'Stochastics (fast, full, slow)' },
    { label: 'Volume Profile', value: 'Volume Profile' },
    { label: 'Volume Weighted Average Price', value: 'Volume Weighted Average Price' },
    { label: 'Other', value: 'Other' },
    { label: 'Alligator', value: 'Alligator' },
    { label: 'Ichimoku Cloud', value: 'Ichimoku Cloud' },
    { label: 'Fibonacci Extensions', value: 'Fibonacci Extensions' },
    { label: 'Average Directional Index', value: 'Average Directional Index' },
];

const TradingIndicators = ({ onChange }) => {
    const handleChange = selectedOptions => {
        onChange(selectedOptions.map(option => option.value));
    };

    return (
        <Select
            options={indicators}
            onChange={handleChange}
            isMulti
            placeholder="Trading Indicators"
        />
    );
};

export default TradingIndicators;
