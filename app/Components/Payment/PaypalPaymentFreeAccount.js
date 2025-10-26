import React, { useEffect } from "react";
import { affiliatly_data, getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/app/stores/userStore";
import axios from "axios";
import { useToast } from "../Toast/ToastProvider";

const PaypalPaymentFreeAccount = ({ accountType = "", account_id = null, formType = "", amount = "", coupon_code = "", onResetSuccess, handleLoader }) => {
  const router = useRouter();
    const toast = useToast()
  const setCouponAmountAfterApply = useUserStore((state) => state.setCouponAmountAfterApply);
  const handleFreeAccount = async () => {
    const account_type = parseInt(accountType.replace(/\D/g, ""), 10);
    let requestData = {
      account_type: `${account_type}K Trading Combine`,
      data: { orderId: null },
      affiliatly_data: { ...affiliatly_data, coupon_code },
      reset_type: "trading",
    };

    let susbcribe_url = `${process.env.LOCAL_BASE_URI}/subscription/paypal/capture-and-subscribe/`;
    if (formType === "reset") {
      susbcribe_url = `${process.env.LOCAL_BASE_URI}/tradovate/capture-and-reset/`;
      requestData = {
        data: { orderId: null },
        affiliatly_data: { ...affiliatly_data, coupon_code },
        coupon_code,
        account_id,
        reset_type: "trading",
      };
    }
    if (formType === "purchase" || formType === "purchaseFunded") handleLoader(true);
    try {
      const response = await axios.post(susbcribe_url, requestData, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          "Content-Type": "application/json",
        },
      });
      if (formType === "reset") {
        onResetSuccess();
        toast.success("Account Reset successfully!");
        setTimeout(() => {
          router.push("/dashboard");
        }, 3000);
      }
      if (formType === "purchase") {
        handleLoader(false);
        toast.success("Account purchased successfully!.");
        setTimeout(() => {
          router.push("/dashboard");
        }, 3000);
      }
      if (formType === "purchaseFunded") {
        handleLoader(false);
        toast.success("Account purchased successfully.");
        onResetSuccess();
      }
      setCouponAmountAfterApply(50);
    } catch (error) {
      console.log("catch error", error);
      handleLoader(false);
      toast.error(error?.response?.data?.error);
    }
  };

  return (
    <>
      <a href="#" className="paypal-button" onClick={handleFreeAccount}>
        <span className="paypal-icon">
          <span>Pay</span>
          <span>Pal</span>
        </span>
      </a>
      <br />
    </>
  );
};

export default PaypalPaymentFreeAccount;
