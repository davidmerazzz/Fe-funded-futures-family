"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "../stores/userStore";
import axios from "axios";
import Sidebar from "../Components/Sidebar/Sidebar";
const FormData = require("form-data");
import "./styles.css";
import { getAccessToken, logOut } from "@/utils/auth";
import { useToast } from "../Components/Toast/ToastProvider";

const Login = () => {
  const router = useRouter();
  const toast = useToast()

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isPassShow, setIsPassShow] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  let data = new FormData();

  const setUserInfo = useUserStore((state) => state.setUserInfo); // Keep this hook unconditionally

  useEffect(() => {
    // Check if the user is on a mobile device
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      const mobile =
        /android|avantgo|blackberry|bada\/|bb|blazer|compal|elaine|fennec|hiptop|iemobile|iphone|ipod|iris|kindle|lge|maemo|midp|mmp|mobile|netfront|opera m(ob|in)i|palm(os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.browser|up\.link|vodafone|wap|windows ce|xda|xiino/i.test(
          userAgent
        );
      setIsMobile(mobile);
    };

    checkMobile(); // Run the check once on mount
    // console.log("useEffect reset password");
  }, []); // Empty dependency array to ensure it only runs on mount

  const handleOldPassword = (e) => {
    setOldPassword(e.target.value);
  };

  const handleNewPassword = (e) => {
    setNewPassword(e.target.value);
  };

  const handleConfirmNewPassword = (e) => {
    setConfirmNewPassword(e.target.value);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    let data = new FormData();
    data.append("old_password", oldPassword);
    data.append("new_password1", newPassword);
    data.append("new_password2", confirmNewPassword);

    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: `${process.env.LOCAL_BASE_URI}/accounts/password-update/`,
      headers: {
        Authorization: `Bearer ${getAccessToken()}`,
      },
      data: data,
    };

    axios
      .request(config)
      .then((response) => {
        toast.success("Password Updated Successfully!");
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        toast.error(error.response.data.error);
      });
  };

  const handleClickPass = () => {
    setIsPassShow(!isPassShow);
  };

  const handleMobileValue = () => {
    setIsMobile(!isMobile);
  };

  return (
    <div className="reset-container container-fluid mt-3">
      <div className="row">
        <div className="col-md-2 col-sm-12 dash-left">
          <div className="burger-menu" onClick={handleMobileValue}>
            <i className="fa-solid fa-bars"></i> Menu
          </div>
          {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} />}
        </div>
        <div className="col-md-10 col-sm-12 dash-right justify-content-center d-flex">
          <div className="form-container col-md-3">
            <div className="my-4">
              <h1 className="text-center text-white">Update Password</h1>
            </div>
            <form className="rounded p-2 password-field" onSubmit={submitHandler}>
              <div onClick={handleClickPass} className="eye">
                {!isPassShow ? "Show" : "Hide"} Password
              </div>

              <div className="form-outline mt-3 mb-4">
                <input
                  type={isPassShow ? "text" : "password"}
                  id="old_password_field"
                  className="form-control"
                  value={oldPassword}
                  onChange={handleOldPassword}
                  placeholder="Old Password"
                  required
                />
              </div>

              <div className="form-outline mt-3 mb-4">
                <input
                  type={isPassShow ? "text" : "password"}
                  id="new_password_field"
                  className="form-control"
                  value={newPassword}
                  onChange={handleNewPassword}
                  placeholder="New Password"
                  required
                />
              </div>

              <div className="form-outline mt-3 mb-4">
                <input
                  type={isPassShow ? "text" : "password"}
                  id="confirm_password_field"
                  className="form-control"
                  value={confirmNewPassword}
                  onChange={handleConfirmNewPassword}
                  placeholder="Confirm New Password"
                  required
                />
              </div>

              <button type="submit" className="auth-btn btn btn-block w-100 btn-primary btn-block mb-4">
                Reset Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
