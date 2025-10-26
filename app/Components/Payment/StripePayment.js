import { useState } from "react";
import axios from "axios";
import { getSession } from "next-auth/react";
import { loadStripe } from "@stripe/stripe-js";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { Elements, CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe("pk_live_51Q1GtXE4m6hYiw0wxFFXIbhmGdQ9zekIE7A8KaRQN1P0Hk3TrrrfA7RhdoRRxagydvWuMG36xHTidDqBfun5StVs00tSUF92JQ"); // Replace with your actual publishable key

import React from "react";
import { handleKeyPress } from "@/utils/generic";

function StripePayment({ priceId, amount, isChecked, accountType }) {
  const router = useRouter();
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [cardholderName, setCardholderName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const pathname = usePathname();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    if (!stripe || !elements) {
      return;
    }

    const cardElement = elements.getElement(CardNumberElement);

    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card: cardElement,
      billing_details: {
        name: cardholderName,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      // console.log(paymentMethod.id); return;
      const session = await getSession();
      let token = null;
      if (session) {
        token = session.user.access;
      }
      await axios
        .post(
          `${process.env.LOCAL_BASE_URI}/subscription/add-card/`,
          {
            payment_method_id: paymentMethod.id,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then((response) => {
          setIsLoading(false);
          if (Object.keys(priceId).length !== 0) {
            checkoutSession(response.data.details.id, response.data.details.card.brand, accountType);
          } else {
            router.push("/dashboard");
            setTimeout(() => {
              router.push("/dashboard/billings");
            }, 1000);
          }
        })
        .catch((error) => {
          setIsLoading(false);
          console.log(error);
        });
    }
  };

  const checkoutSession = async (paymentId, brand, accountType) => {
    const session = await getSession();
    let token = null;
    if (session) {
      token = session.user.access;
    }
    // console.log('checkoutSession ',priceId,accountType);
    await axios
      .post(
        `${process.env.LOCAL_BASE_URI}/subscription/checkout/`,
        {
          plan_id: priceId.priceId,
          payment_method: "stripe",
          account_type: `${priceId.accountType}K Trading Combine`,
          payment_method_id: paymentId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((response) => {
        router.push("/dashboard");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-12">
          <div className="card stripe-card-body">
            <div className="card-body">
              <h3 className="card-title mb-4">Payment Details</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  {/* <label className="form-label">Cardholder Name</label> */}
                  <input
                    type="text"
                    className="form-control"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    required
                    style={{ height: "40px" }}
                    placeholder="Name"
                    onKeyPress={handleKeyPress}
                  />
                </div>
                <div className="mb-3">
                  {/* <label className="form-label">Card Number</label> */}
                  <div className="border p-2 rounded">
                    <CardNumberElement
                      options={{
                        style: {
                          base: { fontSize: "16px", color: "#32325d", "::placeholder": { color: "#aab7c4" } },
                          invalid: { color: "#fa755a", iconColor: "#fa755a" },
                        },
                      }}
                    />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-4 mb-3">
                    {/* <label className="form-label">Expiration Date</label> */}
                    <div className="border p-2 rounded">
                      <CardExpiryElement
                        options={{
                          style: {
                            base: { fontSize: "16px", color: "#32325d", "::placeholder": { color: "#aab7c4" } },
                            invalid: { color: "#fa755a", iconColor: "#fa755a" },
                          },
                        }}
                      />
                    </div>
                  </div>
                  <div className="col-md-4 mb-3">
                    {/* <label className="form-label">CVV</label> */}
                    <div className="border p-2 rounded">
                      <CardCvcElement
                        options={{
                          style: {
                            base: { fontSize: "16px", color: "#32325d", "::placeholder": { color: "#aab7c4" } },
                            invalid: { color: "#fa755a", iconColor: "#fa755a" },
                          },
                        }}
                      />
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={!stripe} className="btn btn-primary w-100">
                  {pathname === "/dashboard/billings" ? "Add New Card" : "Make Payment"}
                </button>
              </form>
              {error && <div className="alert alert-danger mt-3">{error}</div>}
              {success && <div className="alert alert-success mt-3">Payment succeeded!</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const WrappedCheckoutForm = (priceId = null, amount = null, accountType = null) => (
  <Elements stripe={stripePromise}>
    <StripePayment priceId={priceId} amount={amount} accountType={accountType} />
  </Elements>
);

export default WrappedCheckoutForm;
