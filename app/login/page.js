"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useUserStore } from "../stores/userStore";

import "./styles.css";
import { checkLoggedStatus, setAuthToken } from "@/utils/auth";
import LoadingSpinner from "../Components/LoadingSpinner";
import { useToast } from "../Components/Toast/ToastProvider";

const Login = () => {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("Trying to Login...");
  const [isPassShow, setIsPassShow] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(false);

  const setUserInfo = useUserStore((state) => state.setUserInfo);

  // redirecting if session exists
  useEffect(() => {
    const checkSession = () => {
      const loggedStatus = checkLoggedStatus();
      if (!loggedStatus) {
        router.push("/login");
      }
      if (loggedStatus) {
        router.push("/dashboard");
      } else {
        setIsPageLoading(true); // Allow rendering if not logged in.
      }
    };
    checkSession();
  }, [router]);

  const checkInputBox = () => {
    if (email.length > 2 && password.length > 2) {
      setIsButtonDisabled(false);
    } else {
      setIsButtonDisabled(true);
    }
  };

  const handleEmail = (e) => {
    setEmail(e.target.value.trim());
    checkInputBox();
  };
  const handlePassword = (e) => {
    setPassword(e.target.value.trim());
    checkInputBox();
  };

  const submitHandler = async (e) => {
    setIsLoading(true);
    setIsLogin(true);
    e.preventDefault();
    // setError(null);

    await axios
      .post(`${process?.env?.LOCAL_BASE_URI}/accounts/login/`, {
        username: email,
        password: password,
      })
      .then((response) => {
        setIsLoading(false);

        setAuthToken(response?.data);

        setLoginMessage("Login Successful!");
        setTimeout(() => {
          if (response?.data?.is_phone_verified === false) {
            router.push("/verify");
          } else {
            router.push("/dashboard");
          }
        }, 2000);
      })
      .catch((error) => {
        setIsLoading(false);
        setIsLogin(false);
        toast.error(error?.response?.data?.error[0]);
      });
  };

  const handleClickPass = () => {
    setIsPassShow(!isPassShow);
  };

  return (
    <>
      {isLogin && (
        <div className="loader-popup-container payment-loader">
          <div className="backdrop"></div>
          <div className="loader-popup position-relative">
            <br />
            {loginMessage}
            <div className="btn-loading-page-center"></div>
          </div>
        </div>
      )}
      {!isPageLoading && (
        <div className="svg-wrapper">
          <LoadingSpinner />
        </div>
      )}
      {isPageLoading && (
        <div className="container auth">
          <div className="row pt-5 d-flex justify-content-center auth-login-container ">
            <div className="col-md-6 col-lg-3 form-container-login">
              <div className="my-4">
                <div className="text-center">
                  {/* <Image width={100} height={100} src="/assets/img/FFF-logo.png" alt="logo" />  */}
                  <img src="/assets/img/FFF-logo.png" style={{ width: "95%" }} alt="logo" />
                </div>
                <h2 className="text-center">Welcome back</h2>
              </div>
              <form className="rounded p-2" onSubmit={submitHandler}>
                {/* <div className="text-title text-center">You can login securely below.</div> */}
                <div className="text-center">
                  <span>Do not have an account?</span>{" "}
                  <strong style={{ fontWeight: "bold" }}>
                    <Link href="/register">Sign Up</Link>
                  </strong>
                </div>
                <div className="form-outline mt-4 mb-4">
                  <input
                    type="text"
                    id="email_field"
                    className="form-control"
                    value={email}
                    onChange={handleEmail}
                    placeholder="Username/Email"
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

                <div className="remember-me-section mb-4">
                  <div className="">
                    <input type="checkbox" id="checkbox" className="mr-2" />
                    <label htmlFor="checkbox">Stay logged in?</label>
                  </div>
                </div>
                <button type="submit" className="auth-btn btn btn-block w-100 btn-primary btn-block mb-4 position-relative">
                  Login {isLoading && <div className="btn-loading"></div>}
                </button>
                <div className="text-green text-center">
                  <Link href="forgot-password" className="green">
                    Forgot your password
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
