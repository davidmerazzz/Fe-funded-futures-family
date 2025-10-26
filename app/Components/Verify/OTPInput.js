// components/OTPInput.js
import React, { useState, useRef } from 'react';

const OTPInput = ({ length = 4, onChange }) => {
    const [values, setValues] = useState(Array(length).fill(''));
    const refs = useRef(Array(length).fill(null));

    const handleChange = (index, event) => {
        const { value } = event.target;
        const newValues = [...values];
        newValues[index] = value;
        setValues(newValues);

        // Move focus to the next input box
        if (value && index < length - 1) {
            refs.current[index + 1].focus();
        }

        // Notify parent component about changes
        onChange(newValues.join(''));
    };

    const handleKeyDown = (index, event) => {
        if (event.key === 'Backspace' && !values[index] && index > 0) {
            // Move focus to the previous input box on backspace press
            refs.current[index - 1].focus();
        }
    };

    return (
        <div>
            {values.map((value, index) => (
                <input
                    key={index}
                    type="text"
                    maxLength="1"
                    value={value}
                    onChange={(e) => handleChange(index, e)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    ref={(input) => (refs.current[index] = input)}
                    style={{
                        width: '2em',
                        height: '3em',
                        marginRight: '0.5rem',
                        fontSize: '1.5rem',
                        textAlign: 'center',
                        border: '1px solid #ccc', // Add border for better visibility
                    }}
                />
            ))}
        </div>
    );
};

export default OTPInput;
