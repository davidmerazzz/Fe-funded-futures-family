"use client";

import React, { useEffect, useState } from "react";

import axios from "axios";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/app/Components/Toast/ToastProvider";

const TradingLiveData = () => {
  const router = useRouter();
  const toast = useToast()

  const [tradingCombineList, setTradingCombineList] = useState([]);
  const [subscriptionId, setSubscriptionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [accountId, setAccountId] = useState(null);
  const [canclesubscriptionPopup, setCanclesubscriptionPopup] = useState(false);
  const [closesubscriptionPopup, setClosesubscriptionPopup] = useState(false);
  const [showPopupIndex, setShowPopupIndex] = useState(null);

  const convertTimeStampToDate = (datetimeStr) => {
    const date = new Date(datetimeStr);

    const year = date?.getFullYear();
    const month = String(date?.getMonth() + 1).padStart(2, "0"); // Months are zero-based
    const day = String(date?.getDate()).padStart(2, "0");

    const hours = String(date?.getHours()).padStart(2, "0");
    const minutes = String(date?.getMinutes()).padStart(2, "0");
    const seconds = String(date?.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const getTradingCombine = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${process?.env?.LOCAL_BASE_URI}/subscription/orders/`, {
        headers: { Authorization: `Bearer ${getAccessToken()}` },
      });

      // console.log('response.data.details', response.data.details);
      const activeAccounts = response?.data;
      setTradingCombineList(activeAccounts);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      if (error?.response?.status === 401) {
        logOut();
        router.push("/login");
      }
      console.error("Error fetching trading challenge data:", error);
    }
  };

  useEffect(() => {
    getTradingCombine();
  }, []);

  const handleCancelAccountConfirmationPopup = (subscriptionID = "", btnType = "") => {
    setCanclesubscriptionPopup(!canclesubscriptionPopup);
    if (subscriptionID !== "") {
      setSubscriptionId(subscriptionID);
    }
    if (btnType === "yes") {
      handleCancleAccount(subscriptionId);
    }
  };

  const handleCloseAccountConfirmationPopup = (accountID = "", btnType = "") => {
    setClosesubscriptionPopup(!closesubscriptionPopup);
    if (accountID !== "") {
      setAccountId(accountID);
    }
    if (btnType === "yes") {
      handleCloseAccount(accountID);
    }
  };

  const handleCloseAccount = async (accountID) => {
    try {
      await axios.post(
        `${process?.env?.LOCAL_BASE_URI}/tradovate/account/close/`,
        {
          account_name: accountID,
        },
        {
          headers: { Authorization: `Bearer ${getAccessToken()}` },
        }
      );
      toast.success("Account has been closed!");

      setCanclesubscriptionPopup(false);
      setAccountId(null);
      getTradingCombine();
    } catch (error) {
      toast.error(error?.response?.data?.error);
      if (error?.response?.status === 401) {
        logOut();
        router.push("/login");
      }
      console.error("Error canceling account:", error);
    }
  };

  const handleCancleAccount = async (subscriptionID) => {
    try {
      await axios.post(
        `${process?.env?.LOCAL_BASE_URI}/subscription/cancel/`,
        {
          subscription_id: subscriptionID,
        },
        {
          headers: { Authorization: `Bearer ${getAccessToken()}` },
        }
      );
      toast.success("Your subscription has been cancelled!");
      setCanclesubscriptionPopup(false);
      setSubscriptionId(null);
      getTradingCombine();
    } catch (error) {
      if (error?.response?.status === 401) {
        logOut();
        router.push("/login");
      }
      toast.error(error?.response?.data?.error);
      console.error("Error canceling account:", error);
    }
  };

  const handleSubscriptionPopup = (index) => {
    setShowPopupIndex(showPopupIndex === index ? null : index);
  };

  return (
    <div>
      <div className="billing-title mt-4">
        <h3>Trading Live Data</h3>
      </div>

      {/* Cancel Account */}
      {canclesubscriptionPopup && (
        <div className="removePopupContainer">
          <div className="confirmation-container">
            <div style={{ textAlign: "center" }} className="mt-2 mb-4">
              Are you sure you want to cancel the account subscription?
            </div>
            <div className="button-container d-flex">
              <button
                className="btn btn-primary"
                onClick={() => handleCancelAccountConfirmationPopup(subscriptionId, "yes")}
                style={{ width: "100px" }}
              >
                Yes
              </button>
              <button
                className="btn btn-primary"
                onClick={() => handleCancelAccountConfirmationPopup(subscriptionId, "no")}
                style={{ width: "100px" }}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Account */}
      {closesubscriptionPopup && (
        <div className="removePopupContainer">
          <div className="confirmation-container">
            <div style={{ textAlign: "center" }} className="mt-2 mb-4">
              Are you sure you want to close the account subscription?
            </div>
            <div className="button-container d-flex">
              <button className="btn btn-primary" onClick={() => handleCloseAccountConfirmationPopup(accountId, "yes")} style={{ width: "100px" }}>
                Yes
              </button>
              <button className="btn btn-primary" onClick={() => handleCloseAccountConfirmationPopup(accountId, "no")} style={{ width: "100px" }}>
                No
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="my-3 billing-container billing-container-tc scrollable-table" style={{ overflowX: "auto" }}>
        <div className="w-100">
          <table className="table w-100">
            <thead>
              <tr>
                <th className="table-dark">Order Type</th>
                <th className="table-dark">Amount</th>
                <th className="table-dark">Billing Type</th>
                <th className="table-dark">Status</th>
                <th className="table-dark">Current Period Start</th>
                <th className="table-dark">Current Period End</th>
                {/* <th className="table-dark">Actions</th> */}
                {/* <th className="table-dark"></th> */}
              </tr>
            </thead>
            <tbody>
              {!isLoading &&
                tradingCombineList.length > 0 &&
                tradingCombineList.map((item, index) => (
                  <tr key={item.account_id || item.subscription_id}>
                    {console.log(item)}
                    <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>{item?.order_type}</td>
                    <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>{item?.amount}</td>
                    <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>{item?.billing_type}</td>
                    <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>{item?.status}</td>
                    <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>
                      {new Date(item?.current_period_start).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
                    </td>
                    <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>
                      {new Date(item?.current_period_end).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
                    </td>

                    {/* <td style={{ verticalAlign: "middle", backgroundColor: "#E6F0FE", color: "black" }}>
                      <button
                        style={{ width: "220px", margin: "auto", display: "block" }}
                        className="btn btn-gold btn-tc"
                        onClick={() => handleCancelAccountConfirmationPopup(item?.subscription_id, "")}
                      >
                        Cancel Subscription
                      </button>
                    </td> */}
                  </tr>
                ))}

              {!isLoading && tradingCombineList.length === 0 && (
                <tr className="text-center py-4 text-muted">
                  <td colSpan={10} className="text-center py-4 text-muted">
                    No live trading data found.
                  </td>
                </tr>
              )}

              {isLoading && (
                <tr>
                  <td colSpan={10} className="text-center py-4">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="40" height="40">
                      <radialGradient id="a9" cx=".66" fx=".66" cy=".3125" fy=".3125" gradientTransform="scale(1.5)">
                        <stop offset="0" stopColor="#DD90FF"></stop>
                        <stop offset=".3" stopColor="#DD90FF" stopOpacity=".9"></stop>
                        <stop offset=".6" stopColor="#DD90FF" stopOpacity=".6"></stop>
                        <stop offset=".8" stopColor="#DD90FF" stopOpacity=".3"></stop>
                        <stop offset="1" stopColor="#DD90FF" stopOpacity="0"></stop>
                      </radialGradient>
                      <circle
                        transformOrigin="center"
                        fill="none"
                        stroke="url(#a9)"
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray="200 1000"
                        strokeDashoffset="0"
                        cx="100"
                        cy="100"
                        r="70"
                      >
                        <animateTransform
                          type="rotate"
                          attributeName="transform"
                          calcMode="spline"
                          dur="2.4"
                          values="360;0"
                          keyTimes="0;1"
                          keySplines="0 0 1 1"
                          repeatCount="indefinite"
                        ></animateTransform>
                      </circle>
                      <circle
                        transformOrigin="center"
                        fill="none"
                        opacity=".2"
                        stroke="#DD90FF"
                        strokeWidth="14"
                        strokeLinecap="round"
                        cx="100"
                        cy="100"
                        r="70"
                      ></circle>
                    </svg>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TradingLiveData;
