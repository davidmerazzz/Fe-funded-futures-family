"use client";

import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { loadStripe } from "@stripe/stripe-js";
// import { Elements } from "@stripe/react-stripe-js";
// import CheckoutForm from "@/app/Components/Stripe/CheckoutForm";
// import CheckoutFormPaypal from "@/app/Components/Paypal/CheckoutForm";
import Payment from "@/app/Components/Payment/Payment";
import Link from "next/link";
import "./style.css";
import { useUserStore } from "@/app/stores/userStore";
import LoadingSpinner from "../../../Components/LoadingSpinner";
import { useParams } from "next/navigation";

export default function Pricing() {
  const { pricingId } = useParams();
  // const [clientSecret, setClientSecret] = useState(null);
  const [priceId, setPriceId] = useState(null);
  // const [amount, setAmount] = useState(0);
  // const [accountType, setAccountType] = useState();
  const [newPrice, setNewPrice] = useState(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  // const [selectedCard, setSelectedCard] = useState("");
  // const [cards, setCards] = useState([]);
  const planId = useUserStore((state) => state.planId);
  // console.log('planId planId planId' ,planId[0], planId[1].account_type)
  // const handleCheckboxChange = async () => {
  //   setIsChecked(!isChecked);
  // };

  // useEffect(() => {
  //   console.log("pricing page", planId, planId.amount / 100, planId.id, planId.id.split("_")[0] + "_" + planId.id.split("_")[1]);
  //   // setPriceId(params.amt.split("%26")[2]);
  //   // setAccountType(params.amt.split("%26")[1]);
  //   // setAmount(params.amt.split("%26")[0]);
  // });

  const handleDiscountedAmount = (data) => {
    console.log('handleDiscountedAmount', data);
    setNewPrice(data);
  };

  const handleLoader = (state) => {
    setIsPageLoading(state);
  };

  return (
    <>
      {isPageLoading ? (
        <div className="svg-wrapper">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="container">
          <div className="row mt-5">
            <div className="col-md-6 order-left" style={{ margin: "auto", padding: "21px" }}>
              <Link href="/dashboard">
                <button className="btn btn-primary mb-2">
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </Link>
              <h3 style={{ color: 'white' }}>Review Order Details</h3>
              <div className="order-row">
                <div>Account Size</div>
                <div>
                  { 
                    pricingId === 's2f' ?
                    planId[1].account_type?.replace('Trading Combine', 'Funded') :
                    planId[1].account_type
                  }
                </div>
              </div>
              <div className="order-row">
                <div>Trading Platforms</div>
                <div>All Platforms</div>
              </div>
              <div className="order-row">
                  <div style={{ fontWeight: "bold" }}>Total:</div>
                  {!newPrice && <div style={{ fontWeight: "bold" }}>{planId[1]?.amount ? "$" + planId[1]?.amount + (pricingId === 's2f' ? '' : '/mo') : "--"}</div>}
                  {newPrice && (
                    <div style={{ fontWeight: "bold" }}>
                      <span style={{ textDecoration: "line-through", color: "#ccc" }}>${planId[1]?.amount}/mo</span> ${newPrice}{pricingId === 's2f' ? '' : '/mo'}{" "}
                    </div>
                  )}
                </div>
              {console.log('planId', planId)}
              <div className="mt-5">
                <h3 style={{ color: 'white' }}>Payment option </h3>
                <Payment
                  priceId={pricingId}
                  planId={planId[0]}
                  amount={planId[1]?.amount}
                  accountType={planId[1].account_type}
                  onDiscountedAmount={handleDiscountedAmount}
                  handleLoader={handleLoader}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
