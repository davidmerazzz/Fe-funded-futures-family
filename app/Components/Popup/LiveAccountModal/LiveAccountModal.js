"use client";
import React from "react";
import { useState } from "react";
import { useUserStore } from "@/app/stores/userStore";

import WorthyPayment from "../../Payment/WorthyPayment";
import OldWorthyPayment from "../../Payment/OldWorthyPayment";
import WorthyPaymentSavedCard from "../../Payment/WorthyPaymentSavedCard";
import OldWorthyPaymentSavedCard from "../../Payment/OldWorthyPaymentSavedCard";
import PayPalButton from "../../Payment/PaypalPayment";
import PaypalPaymentFreeAccount from "../../Payment/PaypalPaymentFreeAccount";

const LiveAccountModal = ({ handleLiveAccountPopup, selectedOrFirstAccount, handleLoader }) => {
  const [isChecked, setIsChecked] = useState(false);
  const [showSavedCard, setShowSavedCard] = useState(true);

  const userCards = useUserStore((state) => state.userCards);
  const paymentStatus = useUserStore((state) => state.paymentStatus);
  const coupon_code = useUserStore((state) => state.coupon);
  const amountAfterAppliedCoupon = useUserStore((state) => state.amountAfterAppliedCoupon);

  const handleCheckboxChange = (e) => setIsChecked(e.target.checked);
  const toggleWorthyForm = () => setShowSavedCard((prev) => !prev);

  return (
    <div className="payout-popup scrollable-modal">
      <div className="top-popup">
        <div className="modal-header border-0">
          <h5 className="modal-title w-100 text-center">🎉 Congratulations on Your Transition to FFF Live!</h5>
          <div className="close-popup" style={{ marginTop: "-30px" }} onClick={handleLiveAccountPopup}>
            <i className="fa-solid fa-xmark"></i>
          </div>
        </div>
      </div>

      <div className="modal-body text-center">
        <p className="fs-5">You’ve officially been selected to trade in the live environment with FFF Live—great work!</p>
        <p className="my-3">
          As the final step to activate your live account, please complete your market data subscription below. 📊 Live Market Data:
          <strong className="text-success"> $128/month</strong>.
        </p>
        <p className="mb-4">
          This enables full access to live data on your trading platform. Once completed, we’ll activate your data feed and your live account will be
          ready to go.
        </p>
        <p className="mb-4">Let us know if you have any questions—we’re excited to see you take this next step!</p>

        <div className="form-check mb-4 text-start">
          <input className="form-check-input" type="checkbox" id="agreementCheck" checked={isChecked} onChange={handleCheckboxChange} />
          <label className="form-check-label ms-2" htmlFor="agreementCheck">
            I have read and agree to the{" "}
            <a
              href="https://intercom.help/funded-futures-family/en/articles/10115141-payout-policies-and-requirements"
              target="_blank"
              rel="noopener noreferrer"
              className="text-decoration-underline text-primary"
            >
              payout policies and requirements
            </a>
            .
          </label>
        </div>

        <div className="saved-card-button position-relative mb-4">
          <button className="btn btn-primary btn-swap mb-3" style={{ padding: "7px 35px" }} onClick={toggleWorthyForm}>
            {showSavedCard ? "Choose Saved Card" : "Subscribe with New Card"}
          </button>
          <hr className="border-secondary" />
        </div>

        {/* {paymentStatus === "yes" && amountAfterAppliedCoupon === 0 && (
          <PaypalPaymentFreeAccount
            account_id={selectedOrFirstAccount?.account_id}
            accountType={selectedOrFirstAccount?.account_type}
            accountName={selectedOrFirstAccount?.account_name}
            planId={selectedOrFirstAccount?.plan?.plan_id}
            formType="purchaseLive"
            amount={selectedOrFirstAccount?.reset_fee}
            coupon_code={coupon_code}
            onResetSuccess={handleLiveAccountPopup}
            handleLoader={handleLoader}
          />
        )} */}

        {/* {console.log('selectedOrFirstAccount', selectedOrFirstAccount)}
                {console.log('selectedOrFirstAccount', selectedOrFirstAccount)} */}

        {/* {paymentStatus === "yes" && amountAfterAppliedCoupon !== 0 && (
          <PayPalButton
            isChecked={isChecked}
            accountType={selectedOrFirstAccount?.account_type}
            account_id={selectedOrFirstAccount?.account_id}
            accountName={selectedOrFirstAccount?.account_name}
            planId={selectedOrFirstAccount?.plan?.plan_id}
            amount={selectedOrFirstAccount?.reset_fee}
            coupon_code={coupon_code}
            formType="purchaseLive"
            onResetSuccess={handleLiveAccountPopup}
            handleLoader={handleLoader}
          />
        )} */}
        {/* {console.log('selectedOrFirstAccount', selectedOrFirstAccount)} */}
        {showSavedCard ? (
          <OldWorthyPayment
            isChecked={isChecked}
            planId={selectedOrFirstAccount?.plan?.plan_id}
            accountName={selectedOrFirstAccount?.account_name}
            accountType={selectedOrFirstAccount?.account_type}
            account_id={selectedOrFirstAccount?.account_id}
            amount={selectedOrFirstAccount?.plan?.activation_fee}
            formType="purchaseLive"
            onResetSuccess={handleLiveAccountPopup}
            takeConfirmation={true}
            handleLoader={handleLoader}
          />
        ) : (
          <OldWorthyPaymentSavedCard
            accountType={selectedOrFirstAccount?.account_type}
            accountName={selectedOrFirstAccount?.account_name}
            account_id={selectedOrFirstAccount?.account_id}
            amount={selectedOrFirstAccount?.plan?.activation_fee}
            formType="purchaseLive"
            cardList={userCards}
            onResetSuccess={handleLiveAccountPopup}
            takeConfirmation={true}
            handleLoader={handleLoader}
          />
        )}
      </div>
    </div>
  );
};

export default LiveAccountModal;
