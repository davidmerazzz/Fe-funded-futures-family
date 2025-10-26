import React from 'react';
import 'react-phone-input-2/lib/style.css';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/material.css';

const PhoneInputField = ({ value, onChange }) => {
  return (
    <div>
      <PhoneInput
        country={'us'}
        value={value}
        onChange={onChange}
        inputStyle={{ width: '100%' }}
      />
    </div>
  );
};

export default PhoneInputField;