import React from 'react';
import Select from 'react-select';

const experience = [
    { label: '0-11 months', value: '0-11 months' },
    { label: '1 year', value: '1 year' },
    { label: '2 years', value: '2 years' },
    { label: '3 years', value: '3 years' },
    { label: '4 years', value: '4 years' },
    { label: '5+ years', value: '5+ years' },
];

const TradingExperience = ({ onChange }) => {
    const handleChange = selectedOption => {
        onChange(selectedOption.value);
    };

    return (
        <>
            <Select
                options={experience}
                onChange={handleChange}
                placeholder="Trading Experience"
            />
        </>
    );
};

export default TradingExperience;
