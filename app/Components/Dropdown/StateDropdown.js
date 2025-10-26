import { useState } from 'react';

const StateDropdown = ({ states, onSelectState }) => {
    const [selectedState, setSelectedState] = useState('');

    const handleChange = (e) => {
        setSelectedState(e.target.value);
        onSelectState(e.target.value)
    };

    return (
        <div className="country-select-container">
            {/* <label htmlFor="country">Select your state:</label> */}
            <select id="state" className='dropdown-card-form' value={selectedState} onChange={handleChange}>
                <option value="" disabled>Select State</option>
                {states.map((state, index) => (
                    <option key={index} value={state.isoCode}>
                        {state.flag} {state.name}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default StateDropdown;
