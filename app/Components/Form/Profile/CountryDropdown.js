// components/CountryDropdown.js
import React from 'react';
import Select from 'react-select';
import { countries } from 'countries-list'; // Importing the countries data

const countryOptions = Object.entries(countries).map(([countryCode, countryData]) => ({
  value: countryData.name,
  label: `${countryData.name} (${countryCode})`,
}));

const CountryDropdown = ({ onChange, selectedCountry }) => {
  let countryIndex = 0;
  if(selectedCountry){
    countryIndex = countryOptions.findIndex(option => option.value === selectedCountry);
  }
  const handleChange = selectedOption => {
    onChange(selectedOption.value);
  };

  return (
    <Select
      value={countryOptions[countryIndex]}
      options={countryOptions}
      onChange={handleChange}
      placeholder="Select Country"
    />
  );
};

export default CountryDropdown;
