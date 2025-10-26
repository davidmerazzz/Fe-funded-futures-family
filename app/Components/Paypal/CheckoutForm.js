"use client";
import React from 'react'
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

const CheckoutForm = () => {

    // PayPal client ID
    const clientId = 'AfiN4aKbUeQnXng8BdUzL9OcevY_cXbraN-j9AcljtZuWHGv65KW57FPDiyFzVfBxgvoQ2Su9Tfco2uF';
  
    // Function to handle payment completion
    const handlePaymentSuccess = (details, data) => {
      // You can handle further actions here after successful payment
    };
  
    // Function to handle payment cancellation
    const handlePaymentCancel = () => {
      console.log('Payment cancelled');
      // You can handle further actions here if the payment is cancelled
    };
  
    // Function to handle payment error
    const handlePaymentError = (error) => {
      console.error('Payment error:', error);
      // You can handle further actions here if there's an error during payment
    };
  
    return (
      <PayPalScriptProvider options={{ "client-id": clientId }}>
        <PayPalButtons
          createOrder={(data, actions) => {
            return actions.order.create({
              purchase_units: [
                {
                  amount: {
                    value: 10, // Amount to be charged
                    currency_code: 'USD', // Currency
                  },
                },
              ],
            });
          }}
          onApprove={(data, actions) => handlePaymentSuccess(data, actions)}
          onCancel={() => handlePaymentCancel()}
          onError={(error) => handlePaymentError(error)}
        />
      </PayPalScriptProvider>
    );
  };

export default CheckoutForm