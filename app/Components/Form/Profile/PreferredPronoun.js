import React from 'react';
import Select from 'react-select';

const countries = [
  { label: 'Him', value: 'Him' },
  { label: 'Her', value: 'Her' },
  // Add more countries as needed
];

const PreferredPronoun = ({ onChange, prePro }) => {
  let index = 0;
  if(prePro){
    index = countries.findIndex(option => option.value === prePro);
  }
  const handleChange = selectedOption => {
    onChange(selectedOption.value);
  };

  return (
    <Select
      value={countries[index]}
      options={countries}
      onChange={handleChange}
      placeholder="Select Option"
    />
  );
};

export default PreferredPronoun;
