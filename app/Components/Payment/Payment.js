import React, { useState, useEffect } from "react";
import axios from "axios";
import PaymentMethod from "../Form/Payment/PaymentMethod";
import { useRouter } from "next/navigation";
import WorthyPayment from "./WorthyPayment";
import OldWorthyPayment from "./OldWorthyPayment";
import WorthyPaymentSavedCard from "./WorthyPaymentSavedCard";
import OldWorthyPaymentSavedCard from "./OldWorthyPaymentSavedCard";
import { affiliatly_data, getAccessToken, logOut } from "@/utils/auth";
import PaypalPayment from "./PaypalPayment";
import { useUserStore } from "@/app/stores/userStore";
import PayPalButton from "./PaypalPayment";
import Image from "next/image";
import PaypalPaymentFreeAccount from "./PaypalPaymentFreeAccount";

function Payment({ priceId, planId, amount, accountType, onDiscountedAmount, handleLoader }) {
  const paymentStatus = useUserStore((state) => state.paymentStatus);
  const amountAfterAppliedCoupon = useUserStore((state) => state.amountAfterAppliedCoupon);
  const coupon_code = useUserStore((state) => state.coupon);
  const router = useRouter();
  const [popupCaretUp, setPopupCaretUp] = useState(false);
  const [selectedCard, setSelectedCard] = useState("");
  const [cards, setCards] = useState([]);
  const [isShowAddNew, setIsShowAddNew] = useState(false);
  const [isPurchaseClicked, setIsPurchaseClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [cardList, setCardLIst] = useState([]);
  const [showSavedCard, setShowSavedCard] = useState(true);

  const handlePopupDropDown = () => {
    setPopupCaretUp(!popupCaretUp);
  };
  const handlePopupDropdownData = (item) => {
    setSelectedCard(item);
  };

  const handleAddNewCard = () => {
    setIsShowAddNew(!isShowAddNew);
  };

  const handleCheckboxChange = async () => {
    setIsChecked(!isChecked);
  };

  const getCards = async () => {
    axios
      .get(`${process.env.LOCAL_BASE_URI}/subscription/cards-list/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setCardLIst(response?.data);
        // setCards(response?.data?.details);
        setCards(response?.data);
        console.log(response);
        // setSelectedCard(response?.data?.details[0]);
        setSelectedCard(response?.data[0]);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  const beginCheckoutEvent = async () => {
    // console.log("beginCheckoutEvent beginCheckoutEvent");
    const account_type = parseInt(accountType?.replace(/\D/g, ""), 10);
    if (typeof window !== "undefined") {
      dataLayer = dataLayer || [];
      dataLayer.push({
        event: "begin_checkout",
        items: [
          {
            item_name: accountType,
            account_type: `${account_type}K Trading Combine`,
            currency: "USD",
            amount: amount,
            quantity: 1,
          },
        ],
      });
    }
  };

  useEffect(() => {
    beginCheckoutEvent();
    getCards();
  }, []);

  const toggleWorthyForm = () => {
    setShowSavedCard(!showSavedCard);
  };

  const handleDiscountedAmount = (data) => {
    onDiscountedAmount(data);
  };

  return (
    <>
      <div className="mt-5">
        <div className="mb-2 mt-4" style={{ marginTop: "-30px" }}>
          <div className="trading-agreement-container">
            <div
              className="mb-3"
              style={{
                fontSize: "14px",
                color: "black",
                height: "200px",
                fontWeight: "400",
                overflow: "scroll",
                overflowX: "hidden",
                boxShadow: "0 0 10px rgba(0,0,0,0.5)",
                padding: "10px",
                borderRadius: "5px",
                backgroundColor: "white",
              }}
            >
              <div>
                <strong>Funded Futures Family – Account Rebill Agreement</strong>
              </div>
              <div>
                By enrolling in a Funded Futures Family (FFF) account—Evaluation or Funded—you acknowledge the following terms. Your membership begins
                upon purchase and automatically renews every 30 days unless you cancel or achieve full funding.
              </div>
              <div className="mt-2">
                <strong>Account Rebilling</strong>
              </div>
              <div>
                All FFF accounts are billed on a 30-day cycle based on your initial sign-up date Billing continues each month until you manually
                cancel or—if eligible—graduate into a funded account (ending billing). Violating core rules such as Maximum Drawdown does not stop
                billing; your account remains active and subject to rebilling.
              </div>
              <div className="mt-2">Manual Resets are available for both Evaluation and Funded Accounts:</div>
              <div>
                <ul>
                  <li>
                    Evaluation accounts can use unlimited resets, while Funded accounts are limited to 3 resets per account, with fees based on
                    account size
                  </li>
                  <li>
                    Auto Reset at Rebill™️ is exclusive to Evaluation Accounts: if your evaluation is ineligible at rebill, you receive one free reset
                    automatically.
                  </li>
                  <li>For Funded Accounts, only manual resets apply—there is no auto reset.</li>
                </ul>
              </div>
              <div className="mt-2">
                <strong>Cancellations</strong>
              </div>
              <div>You must manually cancel your account via your dashboard or support.</div>
              <div>Cancelling and reactivating within the same 30-day period does not reset your original billing date.</div>
              <div>Cancellation is permanent: you cannot restore the same account and must purchase a new one if you wish to continue.</div>
              <div className="mt-2">
                <strong>Refunds</strong>
              </div>
              <div>
                If, within 72 hours of your first-ever FFF purchase you find the service unsuitable, we will refund up to one monthly rebill payment
                after receiving feedback.
              </div>
              <div className="mt-2">Refunds are not available for:</div>
              <div>
                <ul>
                  <li>Accounts with trading activity already performed,</li>
                  <li>Platform change requests post‑start,</li>
                  <li>Promotion misuse/errors,</li>
                  <li>Any account activity beyond the first 72 hours</li>
                </ul>
              </div>
              <div className="mt-2">
                <strong>Dispute Disclosure</strong>
              </div>
              <div>By using our services, you agree to the following:</div>
              <div className="mt-2">
                <strong>Agreement to Policies</strong>
              </div>
              <div>You accept and will comply with all FFF policies, rules, and procedures.</div>
              <div className="mt-2">
                <strong>Dispute Policy</strong>
              </div>
              <div>
                Filing a payment dispute (e.g., chargeback or bank claim) is strictly prohibited and can lead to a ban from the Funded Futures Family
                platform.
              </div>

              <div className="mt-2">
                <strong>Purchase Authorization</strong>
              </div>
              <div>
                You authorize all charges made, acknowledge your obligations, and accept that purchases are final unless covered by our refund policy.
              </div>

              <div className="mt-2">
                <strong>Financial Responsibility</strong>
              </div>
              <div>
                If you initiate a dispute that FFF successfully defends, you are liable for all outstanding balances and any fees incurred during the
                dispute process. Outstanding rebill charges may be referred to collections, with attorney or collection fees added to the amount owed.
              </div>

              <div className="mt-2">
                <strong>Market Data Add‑Ons (If Offered)</strong>
              </div>
              <div>Market data subscriptions renew automatically on the 1st of each month until canceled.</div>
              <div>You manage subscriptions through your FFF dashboard; access continues through the billing month after cancellation.</div>
              <div>
                If you do not hold an active Evaluation or Funded account, any market data subscription will automatically terminate and must be
                resubscribed when you purchase a new account.
              </div>

              <div className="mt-2">
                <strong>Credit Card Authorization</strong>
              </div>
              <div>
                By agreeing at checkout, you confirm that all provided payment details are accurate and authorize Funded Futures Family LLC to process
                charges in accordance with these terms. For more details, please refer to our full Terms & Conditions, Risk Disclosure, and Privacy
                Policy on fundedfuturesfamily.com.
              </div>
            </div>
            <div>
              <input type="checkbox" checked={isChecked} onChange={handleCheckboxChange} /> <span>Check this box to confirm your agreement.</span>
            </div>
          </div>
        </div>
        {/* {paymentStatus !== "yes" && ( */}
        <div className="saved-card-button position-relative mb-5">
          <button className="btn btn-primary btn-swap" style={{ marginBottom: "10px", padding: "7px 35px" }} onClick={toggleWorthyForm}>
            {showSavedCard && <span>Choose Saved Card</span>}
            {!showSavedCard && <span>Subscribe with New Card</span>}
          </button>
          <hr />
          {/* <div className='or-text' style={{ color: "white", fontSize: "16px" }}><i className="fa-solid fa-rotate"></i></div> */}
        </div>
        {/* )} */}

        {amountAfterAppliedCoupon === 0 && (
          <div>
            {paymentStatus === "yes" && (
              <>
                <PaypalPaymentFreeAccount
                  accountType={accountType}
                  formType="purchase"
                  amount={amount}
                  coupon_code={coupon_code}
                  handleLoader={handleLoader}
                />
                <br />
              </>
            )}
          </div>
        )}

        {/* <div>
          <PayPalButton
            planId={planId && planId}
            accountType={accountType && accountType}
            formType="purchase"
            amount={amount && amount}
            onDiscountedAmount={handleDiscountedAmount}
          />
          <br />
        </div> */}

        {amountAfterAppliedCoupon !== 0 && (
          <div>
            {paymentStatus === "yes" && (
              <>
                <PayPalButton
                  planId={planId}
                  accountType={accountType}
                  formType="purchase"
                  amount={amount}
                  isChecked={isChecked}
                  onDiscountedAmount={handleDiscountedAmount}
                />
                <br />
              </>
            )}
          </div>
        )}
        {/* {paymentStatus !== "yes" && (
          <div> */}
        {/* {console.log('payment.js',priceId, planId, amount, accountType, onDiscountedAmount)} */}
        {showSavedCard && (
          <OldWorthyPayment
            planId={planId}
            priceId={priceId}
            amount={amount}
            accountType={accountType}
            formType="purchase"
            onDiscountedAmount={handleDiscountedAmount}
            isChecked={isChecked}
            handleLoader={handleLoader}
          />
        )}
        {!showSavedCard && (
          <OldWorthyPaymentSavedCard
            planId={planId}
            priceId={priceId}
            cardList={cardList}
            accountType={accountType}
            formType="purchase"
            amount={amount}
            onDiscountedAmount={handleDiscountedAmount}
            isChecked={isChecked}
            handleLoader={handleLoader}
          />
        )}
      </div>
      {/* )}
      </div> */}
    </>
  );
}

export default Payment;
