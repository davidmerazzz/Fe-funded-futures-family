import React from 'react';
import Select from 'react-select';

const hours = [
  { label: 'Asia Day Session (20:00 - 03:00)', value: 'Asia Day Session (20:00 - 03:00)' },
  { label: 'EU Day Session (02:00 - 11:30)', value: 'EU Day Session (02:00 - 11:30)' },
  { label: 'US Day Session (08:00 - 15:10)', value: 'US Day Session (08:00 - 15:10' },
  { label: 'US Full Session (17:00 - 15:10)', value: 'US Full Session (17:00 - 15:10)' },
];

const TradingHours = ({ onChange }) => {
  const handleChange = selectedOption => {
    onChange(selectedOption.value);
  };

  return (
    <Select
      options={hours}
      onChange={handleChange}
      placeholder="Trading Hours"
    />
  );
};

export default TradingHours;
