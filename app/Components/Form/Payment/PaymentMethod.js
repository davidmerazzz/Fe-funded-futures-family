import React from 'react';
import Select from 'react-select';

const methods = [
  { label: 'Select Method', value: 'Select Method' },
  { label: 'Stripe', value: 'Stripe' },
  { label: 'Paypal', value: 'Paypal' },
];

const PaymentMethod = ({ onChange, method }) => {
  let index = 0;
  if(method){
    index = methods.findIndex(option => option.value === method);
  }
  const handleChange = selectedOption => {
    onChange(selectedOption.value);
  };

  return (
    <Select
      className="payment-select"
      value={methods[index]}
      options={methods}
      onChange={handleChange}
      placeholder="Select Payment Method"
    />
  );
};

export default PaymentMethod;
