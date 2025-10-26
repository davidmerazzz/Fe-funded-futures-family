import { useState } from 'react';

const CountryDropdown = ({ countries, onSelectCountry }) => {
    const [selectedCountry, setSelectedCountry] = useState('');

    const handleChange = (e) => {
        setSelectedCountry(e.target.value);
        onSelectCountry(e.target.value)
    };

    return (
        <div className="country-select-container">
            {/* <label htmlFor="country">Select your country:</label> */}
            <select id="country" className='dropdown-card-form' value={selectedCountry} onChange={handleChange}>
                <option value="" disabled>Select Country</option>
                {countries.map((country, index) => (
                    <option key={index} value={country.isoCode}>
                        {country.name}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default CountryDropdown;
