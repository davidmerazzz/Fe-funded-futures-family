"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import OTPInput from "../Components/Verify/OTPInput";
import { getAccessToken, getUserInfoObj, logOut, setAuthToken } from "@/utils/auth";

const VerifyOtp = () => {
  const [otp, setOtp] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();

  const handleStartOver = () => {
    router.push("/verify");
  };

  const handleOtpChange = (value) => {
    setOtp(value);
  };

  const phoneNumber = useMemo(() => searchParams.get("phone"), [searchParams]);

  const handleSubmitCode = async () => {
    await axios
      .post(
        `${process.env.LOCAL_BASE_URI}/accounts/twilio/verify_otp/`,
        {
          to: `+${phoneNumber.replace(/^\s+/g, "")}`,
          otp_code: otp,
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      )
      .then((response) => {
        let getData = getUserInfoObj();
        getData.is_phone_verified = true;
        setAuthToken(getData);
        router.push("/dashboard");
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  return (
    <div className="container container-fluid verify-top auth">
      <div className="row d-flex justify-content-center auth-otp-container auth-container">
        <div className="col-md-6 text-center verify-step">
          <h1 className="mb-3">Enter Verification Code</h1>
          <p>Please enter the 4-digit verification code that was sent to your phone number {phoneNumber && `+${phoneNumber}`}</p>
          <OTPInput onChange={handleOtpChange} />
          <button className="btn btn-primary mt-3" onClick={handleSubmitCode}>
            Verify Code
          </button>
          <div className="mt-4">
            Did not get a code?{" "}
            <span onClick={handleStartOver} style={{ color: "#ccc", cursor: "pointer" }}>
              Start Over
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const VerifyOtpSuspense = () => {
  return (
    <Suspense>
      {" "}
      <VerifyOtp />{" "}
    </Suspense>
  );
};

export default VerifyOtpSuspense;
