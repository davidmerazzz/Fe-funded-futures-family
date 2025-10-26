import React from 'react';
import Select from 'react-select';

const timeframe = [
  { label: '1 min', value: '1 min' },
  { label: '5 min', value: '5 min' },
  { label: '15 min', value: '15 min' },
  { label: '30 min', value: '30 min' },
  { label: '60 min', value: '60 min' },
  { label: '120 min', value: '120 min' },
  { label: '240 min', value: '240 min' },
  { label: 'Daily', value: 'Daily' },
  { label: 'Weekly', value: 'Weekly' },
  { label: 'Monthly', value: 'Monthly' },
];

const ChartTimeframe = ({ onChange }) => {
  const handleChange = selectedOption => {
    onChange(selectedOption.value);
  };

  return (
    <Select
      options={timeframe}
      onChange={handleChange}
      placeholder="Preferred Chart Timeframe"
    />
  );
};

export default ChartTimeframe;
