"use client";

import axios from "axios";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import ReCAPTCHA from "react-google-recaptcha";

import styles from "./styles.css";
import { checkLoggedStatus, setAuthToken } from "@/utils/auth";
import { useToast } from "../Components/Toast/ToastProvider";
import { handleKeyPress } from "@/utils/generic";

const Register = () => {
  const router = useRouter();
  const toast = useToast();
  const [isPassShow, setIsPassShow] = useState(false);
  const [fname, setFname] = useState("");
  const [isFname, setIsFname] = useState(false);
  const [lname, setLname] = useState("");
  const [isLname, setIsLname] = useState(false);
  const [email, setEmail] = useState("");
  const [isEmail, setIsEmail] = useState(false);
  const [username, setUsername] = useState("");
  const [isUsername, setIsUsername] = useState(false);
  const [password, setPassword] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [isBtnDisabled, setIsBtnDisabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [recaptchaValue, setRecaptchaValue] = useState(null);

  const onRecaptchaChange = async (value) => {
    setRecaptchaValue(value);
  };

  // redirecting if session exists
  useEffect(() => {
    // const checkSession = async () => {
    //   const loggedStatus = checkLoggedStatus;
    //   if (loggedStatus) {
    //     router.push("/dashboard");
    //   }
    // };
    // checkSession();
  }, [router]);

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
  };

  const handleConfirmPasswordChange = (e) => {
    const newConfirmPassword = e.target.value;
    setConfirmPassword(newConfirmPassword);
    setPasswordMatch(newConfirmPassword === password);
  };

  const handleCheckboxChange = () => {
    setIsChecked(!isChecked);
  };
  const handleFname = (e) => {
    setIsFname(!fname);
  };

  const handleLname = (e) => {
    setIsLname(!lname);
  };

  const handleEmail = (e) => {
    setIsEmail(!email);
  };

  const handleUsername = (e) => {
    setIsUsername(!username);
  };

  const login = async () => {
    await axios
      .post(`${process?.env?.LOCAL_BASE_URI}/accounts/login/`, {
        username: username,
        password: password,
      })
      .then((response) => {
        setIsLoading(false);

        setAuthToken(response?.data);
        if (response?.data?.is_phone_verified === false) {
          router.push("/verify");
        } else {
          router.push("/dashboard");
        }
      })
      .catch((error) => {
        console.log(error);
        setIsLoading(false);
        toast.error(error?.response?.data?.detail[0]);
      });
  };

  const handleClickPass = () => {
    setIsPassShow(!isPassShow);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    setIsBtnDisabled(true);
    setIsLoading(true);

    try {
      await axios
        .post(`${process.env.LOCAL_BASE_URI}/accounts/register/`, {
          first_name: fname,
          last_name: lname,
          email,
          username: username,
          password: password,
        })
        .then((response) => {
          setIsBtnDisabled(false);
          setIsLoading(false);
          toast.success("Congratulation, You registered Successfully!");
          login();
        })
        .catch((error) => {
          const errorKey = Object.keys(error?.response?.data)[0];
          toast.error(error?.response?.data?.error || error?.response?.data?.[errorKey][0]);
          setIsBtnDisabled(false);
          setIsLoading(false);
        });
    } catch (error) {
      setIsBtnDisabled(false);
      setIsLoading(false);
      console.log(error);
    }
  };

  return (
    <>
      <div className="container container-fluid auth">
        <div className="row d-flex justify-content-center auth-register-container">
          <div className="col-md-7 col-lg-7"></div>
          <div className="col-md-3 col-lg-3 right-form-col">
            <div className="my-1">
              <h1 className="text-center" style={{ fontSize: "26px" }}>
                {/* <Image width={70} height={70} src="/assets/img/FFF-logo.png" /> */}
                <img src="/assets/img/FFF-logo.png" style={{ width: "95%" }} alt="logo" />
              </h1>
              <h5 className="text-center" style={{ fontSize: "16px" }}>
                Already have an account?{" "}
                <strong>
                  <Link href="/login">Login!</Link>
                </strong>
              </h5>
            </div>
            <form className="border-secondary rounded p-2" onSubmit={submitHandler}>
              {/* <h1 className="mb-2">Sign Up: for clients</h1> */}

              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="fname_field"
                  className="form-control"
                  value={fname}
                  onChange={(e) => setFname(e.target.value)}
                  onBlur={handleFname}
                  required
                  placeholder="Legal First Name"
                  onKeyPress={handleKeyPress}
                />
                {isFname && <div className="error-field">Please fill above value</div>}
              </div>

              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="lname_field"
                  className="form-control"
                  value={lname}
                  onChange={(e) => setLname(e.target.value)}
                  onBlur={handleLname}
                  required
                  placeholder="Legal Last Name"
                  onKeyPress={handleKeyPress}
                />
                {isLname && <div className="error-field">Please fill above value</div>}
              </div>

              <div className="form-outline col mb-4">
                <input
                  type="email"
                  id="email_field"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={handleEmail}
                  required
                  placeholder="Email Address"
                />
                {isEmail && <div className="error-field">Please fill above value</div>}
              </div>

              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="user_field"
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={handleUsername}
                  required
                  placeholder="Username"
                  onKeyPress={handleKeyPress}
                />
                {isUsername && <div className="error-field">Please fill above value</div>}
              </div>

              <div className="form-outline password-field">
                <input
                  type={isPassShow ? "text" : "password"}
                  id="password_field"
                  className="form-control"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Password"
                />
                {!isPassShow ? (
                  <i className="fa-solid fa-eye" onClick={handleClickPass}></i>
                ) : (
                  <i className="fa-solid fa-eye-slash" onClick={handleClickPass}></i>
                )}
              </div>
              {/* <div className="form-outline mb-2">
                  <label className="form-label" htmlFor="confirm_password_field">
                    <span className="bg-white label-span">Confirm Password</span>
                  </label>
                  <input
                    type="password"
                    id="confirm_password_field"
                    className="form-control"
                    value={confirmPassword}
                    onChange={handleConfirmPasswordChange}
                  />
                </div> */}
              <p className="password-match">{passwordMatch ? "" : "Passwords do not match"}</p>
              <div>
                <input type="checkbox" checked={isChecked} onChange={handleCheckboxChange} />
                {/* <label htmlFor="checkbox"> */}
                <span className="ml-4 mb-2">
                  {" "}
                  I have read and agree to the &nbsp;
                  <a target="_blank" href="https://fundedfuturesfamily.com/terms-conditions">
                    Terms of use
                  </a>{" "}
                  and &nbsp;
                  <a target="_blank" href="https://fundedfuturesfamily.com/privacy-policy/">
                    Privacy Policies
                  </a>
                </span>
                {/* </label> */}
              </div>
              {!isChecked && <div className="error-field-agreement my-1">You must have to agree our terms and conditions.</div>}

              <div className="captcha-container">
                <ReCAPTCHA sitekey="6LcXsGMqAAAAAEYZf7ImLJKGaYlwVcSt92iA9kyo" onChange={onRecaptchaChange} />
              </div>

              <input type="hidden" id="gclid_field" name="gclid_field" value=""></input>

              <button
                disabled={recaptchaValue && isChecked ? false : true}
                type="submit"
                className="btn btn-block w-100 btn-primary btn-block my-2 auth-btn position-relative"
              >
                Create account {isLoading && <div className="btn-loading"></div>}
              </button>
            </form>
          </div>
          <div className="col-md-2 col-lg-2"></div>
        </div>
      </div>
    </>
  );
  // : (
  //   <div className="loader">
  //     <Image width={100} height={100} src="/assets/img/loader.gif" alt="loader" />
  //   </div>
  // );
};

export default Register;
