"use client";

import React, { useState } from "react";
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

const CheckoutForm = ({ amt, clientSecret }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmitPayment = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const elementResp = await elements.submit();
    if (elementResp.error) {
      setErrorMessage(error.message);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret,
      confirmParams: {
        return_url: `${process.env.LOCAL_BASE_URI}:3000/payment/pricing/${amt}`,
      },
    });

    if (error) {
      setErrorMessage(error.message);
    } else {
      // console.log("Payment result: ", paymentIntent);
    }
  };

  return (
    <form onSubmit={handleSubmitPayment}>
      {clientSecret && <PaymentElement clientSecret={clientSecret} />}
      <button type="submit" className="btn btn-primary mt-2" disabled={!stripe || !stripe.elements}>
        Complete Purchase
      </button>
      {errorMessage && <div>{errorMessage}</div>}
    </form>
  );
};

export default CheckoutForm;