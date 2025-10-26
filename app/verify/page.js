"use client";

import React, { useEffect, useState } from "react";
import PhoneInputField from "../Components/Verify/PhoneInputField";
import { useRouter } from "next/navigation";
import axios from "axios";
import { getAccessToken, logOut, checkLoggedStatus, getIsPhoneVerified } from "@/utils/auth";
import { useToast } from "../Components/Toast/ToastProvider";

const Verify = () => {
  const toast = useToast();
  const [phoneNumber, setPhoneNumber] = useState("");
  const router = useRouter();
  const handlePhoneChange = (value) => {
    setPhoneNumber(value);
  };

  useEffect(() => {
    const checkSession = () => {
      const loggedStatus = checkLoggedStatus();
      const isPhoneVerified = getIsPhoneVerified();
      if (isPhoneVerified) {
        if (loggedStatus) {
          router.push("/dashboard");
        } else {
          router.push("/login");
        }
      } else {
        router.push("/verify");
      }
    };
    checkSession();
  }, [router]);

  const handleSignOut = () => {
    logOut();
    router.push("/login");
  };

  const handleSubmitNumber = async () => {
    await axios
      .post(
        `${process.env.LOCAL_BASE_URI}/accounts/twilio/send_otp/`,
        {
          to: `+${phoneNumber}`,
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      )
      .then((response) => {
        toast.success(`Verification OTP code is send to ${phoneNumber}`)
        router.push(`/verifyOtp?phone=+${phoneNumber}`);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        toast.error(error?.response?.data?.error);
      });
  };

  return (
    <div className="container container-fluid verify-top auth">
      <div className="row d-flex justify-content-center auth-otp-container auth-container">
        <div className="col-md-4 text-center verify-step">
          <h3 style={{ color: "black" }} className="mb-3">
            Welcome to Funded Futures Family{" "}
          </h3>
          <p>
            Please take a moment to verify your phone number. We will send a one-time verification code, this helps us to confirm your identity and
            secure your account.
          </p>
          <PhoneInputField value={phoneNumber} onChange={handlePhoneChange} />
          <button className="btn btn-primary mt-3" onClick={handleSubmitNumber}>
            Send Verification Code
          </button>
          <div className="mt-4">
            Having trouble?{" "}
            <span onClick={handleSignOut} style={{ color: "#ccc", cursor: "pointer" }}>
              Log Out
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verify;
