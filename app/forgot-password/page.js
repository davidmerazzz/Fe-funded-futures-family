"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useUserStore } from "../stores/userStore";
import Image from "next/image";
const FormData = require("form-data");

import "./styles.css";
import { getAccessToken, logOut } from "@/utils/auth";
import { useToast } from "../Components/Toast/ToastProvider";

const Login = () => {
  const toast = useToast()
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPassShow, setIsPassShow] = useState(false);
  const [isConfirmPassShow, setIsConfirmPassShow] = useState(false);
  const [isTokenReceived, setIsTokenReceived] = useState(false);
  let data = new FormData();

  const setUserInfo = useUserStore((state) => state.setUserInfo);

  const handleEmail = (e) => {
    setEmail(e.target.value);
  };
  const handlePassword = (e) => {
    setPassword(e.target.value);
  };

  const handleClickPass = () => {
    setIsPassShow(!isPassShow);
  };

  const handleConfirmPassword = (e) => {
    setConfirmPassword(e.target.value);
  };

  const handleConfirmClickPass = () => {
    setIsConfirmPassShow(!isConfirmPassShow);
  };

  const handleToken = (e) => {
    setToken(e.target.value);
  };

  // Email submit for otp
  const submitHandler = async (e) => {
    e.preventDefault();

    let data = new FormData();
    data.append("email", email);

    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: `${process.env.LOCAL_BASE_URI}/accounts/request-reset-password/`,
      data: data,
    };

    axios
      .request(config)
      .then((response) => {
        toast.success(`OTP has been sent to your email ${email}`);
        setTimeout(() => {
          setIsTokenReceived(true);
        }, 3000);
      })
      .catch((error) => {
        toast.success(error?.response?.data?.error);
      });
  };

  // Otp submit and change password
  const submitResetHandler = async (e) => {
    e.preventDefault();

    let data = new FormData();
    data.append("new_password", password);
    data.append("confirm_password", confirmPassword);

    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: `${process.env.LOCAL_BASE_URI}/accounts/reset-password/${token}/`,
      data: data,
    };

    axios
      .request(config)
      .then((response) => {
        toast.success(response.data.success);
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        toast.error(error.response.data.error);
      });
  };

  return (
    <>
      {!isTokenReceived && (
        <div className="container auth">
          <div className="row pt-5 d-flex justify-content-center auth-forgot-container">
            <div className="col-md-3 col-lg-3 form-container">
              <div className="my-4">
                <h1 className="text-center">
                  {/* <Image width={100} height={100} src="/assets/img/FFF-logo.png" /> */}
                  <img src="/assets/img/FFF-logo.png" style={{ width: "95%" }} alt="logo" />
                </h1>
                <h2 className="text-center">Forgot Password</h2>
              </div>
              <form className="rounded" onSubmit={submitHandler}>
                <div className="text-center">
                  <strong>
                    Back to Login Page<Link href="/login"> | Login</Link>
                  </strong>
                </div>
                <div className="form-outline mt-4 mb-4">
                  <input type="email" id="email_field" className="form-control" value={email} onChange={handleEmail} placeholder="Email" required />
                </div>
                <button type="submit" className="auth-btn btn btn-block w-100 btn-primary btn-block mb-4">
                  Submit
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* <hr /> */}
      {isTokenReceived && (
        <div className="container container-fluid auth">
          <div className="row pt-5 d-flex justify-content-center auth-forgot-container">
            <div className="col-md-3 col-lg-3 form-container">
              <div className="my-4">
                <div className="text-center">
                  {/* <Image width={100} height={100} src="/assets/img/FFF-logo.png" alt="logo" /> */}
                  <img src="/assets/img/FFF-logo.png" style={{ width: "95%" }} alt="logo" />
                </div>
                <h2 className="text-center">Forgot Password</h2>
              </div>
              <form className="rounded" onSubmit={submitResetHandler}>
                {/* <div className="text-center"><strong>Back to Login Page<Link href="/loign"> | Login</Link></strong>
              </div> */}

                <div className="form-outline mt-3 mb-4 password-field">
                  <input
                    type="text"
                    id="token_field"
                    className="form-control"
                    value={token}
                    onChange={handleToken}
                    placeholder="Enter the OTP"
                    required
                  />
                </div>

                <div className="form-outline mt-3 mb-4 password-field">
                  <input
                    type={isPassShow ? "text" : "password"}
                    id="password_field"
                    className="form-control"
                    value={password}
                    onChange={handlePassword}
                    placeholder="Password"
                    required
                  />
                  {!isPassShow ? (
                    <i className="fa-solid fa-eye" onClick={handleClickPass}></i>
                  ) : (
                    <i className="fa-solid fa-eye-slash" onClick={handleClickPass}></i>
                  )}
                </div>

                <div className="form-outline mt-3 mb-4 password-field">
                  <input
                    type={isConfirmPassShow ? "text" : "password"}
                    id="password_field"
                    className="form-control"
                    value={confirmPassword}
                    onChange={handleConfirmPassword}
                    placeholder="Confirm Password"
                    required
                  />
                  {!isConfirmPassShow ? (
                    <i className="fa-solid fa-eye" onClick={handleConfirmClickPass}></i>
                  ) : (
                    <i className="fa-solid fa-eye-slash" onClick={handleConfirmClickPass}></i>
                  )}
                </div>

                <button type="submit" className="auth-btn btn btn-block w-100 btn-primary btn-block mb-4">
                  Reset Password
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
