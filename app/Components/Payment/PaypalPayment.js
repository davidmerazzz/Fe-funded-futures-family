"use client";
import { getAccessToken, getCustomerEmail, logOut } from "@/utils/auth";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { useUserStore } from "@/app/stores/userStore";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useToast } from "../Toast/ToastProvider";

export default function PayPalButton({
  planId = "",
  accountType = "",
  accountName = "",
  formType = "",
  account_id = null,
  amount = null,
  onDiscountedAmount,
  onResetSuccess,
  isChecked = false,
}) {
  const toast = useToast();
  const setWorthyPaymentFailed = useUserStore((state) => state.setWorthyPaymentFailed);
  const router = useRouter();
  const coupon_code = useUserStore((state) => state.coupon);
  const accountTypeRef = useRef(accountType);
  const isCheckedRef = useRef(isChecked);
  const setAddFundedPopup = useUserStore((state) => state.setAddFundedPopup);
  const setRefreshAccounts = useUserStore((state) => state.setRefreshAccounts);
  const [isCheckedState, setIsCheckedState] = useState(false);

  const initialOptions = {
    "client-id": "AS7sFkuTqjuzx2JJmr2FzgbjR8ud9CU6CxEneOGcl0x4Vbco2HBkv1VmuF25EG5Uv48eW76odrV5QK4m",
    currency: "USD",
  };
  const [orderId, setOrderId] = useState("");
  const getCookieValues = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
  };
  const affiliatlyCookieValues = getCookieValues("affiliatly_v3");
  const affiliatly_data = {
    id_user: affiliatlyCookieValues ? cookieArray[1]?.split("=")[1] || "" : "",
    id_hash: affiliatlyCookieValues ? cookieArray[0]?.split("=")[1] || "" : "",
    aff_uid: affiliatlyCookieValues ? cookieArray[2]?.split("=")[1] || "" : "",
    coupon_code: coupon_code,
  };
  useEffect(() => {
    accountTypeRef.current = accountType;
    // console.log("📢[PaypalPayment.js:49]: isChecked: ", isChecked);
    isCheckedRef.current = isChecked;
    setIsCheckedState(isChecked);
  }, [accountType, isChecked]);

  // console.log(planId, accountType, accountName, formType, account_id = null, amount);

  return (
    <>
      {/* {console.log("📢[PaypalPayment.js:59]: isCheckedRef.current: ", isCheckedState)} */}
      <PayPalScriptProvider options={initialOptions}>
        {/* {console.log("📢[PaypalPayment.js:61]: isCheckedRef.current: ", isCheckedState)} */}
        <PayPalButtons
          style={{ layout: "vertical" }}
          fundingSource="paypal"
          disabled={!isCheckedState}
          createOrder={async (data, actions) => {
            try {
              const requestData = {
                account_type: `${parseInt(accountTypeRef.current.replace(/\D/g, ""), 10)}K Trading Combine`,
                plan_id: planId,
                purpose: formType === "purchase" ? "new_subscription" : formType === "purchaseFunded" ? "activation" : "",
                account_name: accountName,
                // account_type: accountTypeRef.current,
                coupon_code: coupon_code,
                account_id: account_id,
                reset_type: "trading",
                is_rebill_terms_accepted: formType === "purchaseFunded" ? isCheckedState : !isCheckedState,
              };

              let create_order_url = `${process.env.LOCAL_BASE_URI}/subscription/paypal/create-order/`;

              // if (formType === "purchase" || formType === "purchaseFunded") handleLoader(true);
              if (formType === "purchase" || formType === "purchaseFunded") {
                create_order_url = `${process.env.LOCAL_BASE_URI}/subscription/paypal/create-order/`;
              } else {
                create_order_url = `${process.env.LOCAL_BASE_URI}/tradovate/create-reset-order/`;
              }
              // console.log(formType === "purchase" || "purchaseFunded"
              //     ? `${process.env.LOCAL_BASE_URI}/subscription/paypal/create-order/`
              //     : `${process.env.LOCAL_BASE_URI}/tradovate/create-reset-order/`)

              // console.log(formType);

              // const create_order_url =
              //   formType === ("purchase" || "purchaseFunded")
              //     ? `${process.env.LOCAL_BASE_URI}/subscription/paypal/create-order/`
              //     : `${process.env.LOCAL_BASE_URI}/tradovate/create-reset-order/`;

              const response = await axios.post(create_order_url, requestData, {
                headers: {
                  Authorization: `Bearer ${getAccessToken()}`,
                  "Content-Type": "application/json",
                },
              });
              console.log(response.data.id, "66");
              // if (formType === "purchase" || formType === "purchaseFunded") handleLoader(false);
              setOrderId(response.data.id);
              return response.data.id;
            } catch (error) {
              // if (formType === "purchase" || formType === "purchaseFunded") handleLoader(false);
              if (error?.response?.status === 401) {
                logOut();
                router.push("/login");
              }
              console.error("Error creating PayPal order:", error);
              toast.error(error?.response?.data?.error);
              throw error;
            }
          }}
          onApprove={async (data, actions) => {
            console.log("onApprove", data);
            // console.log(formType, accountTypeRef.current, `${parseInt(accountTypeRef.current.replace(/\D/g, ""), 10)}K Trading Combine`)
            try {
              const requestData = {
                data: data,
                order_id: data.orderID,
                plan_id: planId,
                // account_type: `${parseInt(accountTypeRef.current.replace(/\D/g, ""), 10)}K Trading Combine`,
                // account_type: accountTypeRef.current,
                payment_method: "paypal",
                account_name: accountName,
                account_type:
                  formType === "purchase" ? accountTypeRef.current : `${parseInt(accountTypeRef.current.replace(/\D/g, ""), 10)}K Trading Combine`,
                coupon_code: coupon_code,
                affiliatly_data: affiliatly_data,
                account_id: account_id,
                reset_type: "trading",
                is_rebill_terms_accepted: formType === "purchaseFunded" ? isCheckedState : !isCheckedState,
              };

              console.log("requestDatarequestData", requestData);

              let susbcribe_url = "";
              if (formType === "purchase") {
                susbcribe_url = `${process.env.LOCAL_BASE_URI}/subscription/paypal/capture-and-subscribe/`;
              } else if (formType === "purchaseFunded") {
                susbcribe_url = `${process.env.LOCAL_BASE_URI}/tradovate/assign-funded-account/`;
              } else {
                susbcribe_url = `${process.env.LOCAL_BASE_URI}/tradovate/capture-and-reset/`;
              }

              const response = await axios.post(susbcribe_url, requestData, {
                headers: {
                  Authorization: `Bearer ${getAccessToken()}`,
                  "Content-Type": "application/json",
                },
              });
              console.log("Payment capture result:", response.data);

              if (formType === "purchase" || formType === "purchaseFunded") {
                setWorthyPaymentFailed("no");
                setAddFundedPopup(true);
                toast.success("Account purchased successfully.");
                setTimeout(() => {
                  router.push("/dashboard");
                }, 3000);
              }
              if (formType === "reset") {
                setWorthyPaymentFailed("no");
                toast.success("Account reset successfully.");
                // setTimeout(() => {
                onResetSuccess();
                setRefreshAccounts(true);
                router.push("/dashboard");
                // }, 3000);
              }
              if (formType === "purchaseFunded") {
                toast.success("Account purchased successfully.");
                onResetSuccess();
              }

              const approvalUrl = response?.data?.approval_url;
              if (approvalUrl) {
                console.log("Redirecting user to PayPal approval link:", approvalUrl);
                window.location.href = approvalUrl;
              }

              // gtm dataLayer
              if (typeof window !== "undefined") {
                const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000);
                requestData.email = getCustomerEmail();
                requestData.item_id = `co_${randomSevenDigitNumber}`;
                dataLayer = dataLayer || [];
                dataLayer.push({
                  event: "purchase",
                  user_data: { requestData },
                });
                console.log("after paypal checkout data layer", dataLayer);
              }
            } catch (error) {
              console.error("Error capturing PayPal payment:", error);
              if (error?.response?.status === 401) {
                logOut();
                router.push("/login");
              }
              toast.error(error?.response?.data?.error);
            }
          }}
          onError={(err) => {
            toast.error(err?.response?.data?.error);
            console.error("PayPal error", err);
          }}
        />
      </PayPalScriptProvider>
    </>
  );
}
