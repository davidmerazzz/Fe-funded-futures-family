"use client";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useUserStore } from "@/app/stores/userStore";
import Image from "next/image";
import Plans from "../Subscription/Plans";
import ConfirmationModal from "../Popup/Confirmation/confirmationModal";
import FundedAccountModal from "../Popup/FundedPayment/FundedAccountModal";
import "./Sidebar.css"; // Import the CSS file
import { checkLoggedStatus, getAccessToken, getCustomerUsername, getIsPhoneVerified, logOut } from "@/utils/auth";
import { useToast } from "../Toast/ToastProvider";
import logo from "../../../public/assets/img/Final FIle02-01-3.png";

const Sidebar = ({ onToggleSidebarCollapseValue, onToggleSidebarValue, handleLoader, isMobile }) => {
  let userInfo;
  const toast = useToast();
  const router = useRouter();
  const path = usePathname();
  const [isLoader, setIsLoader] = useState(true);
  const [isAssignedFunded, setIsAssignedFunded] = useState(true);
  const [isPlanShow, setIsPlanShow] = useState(false);
  const [childValue, setChildValue] = useState(false);
  const [expressAccount, setExpressAccount] = useState(false);
  // const [payoutModal, setPayoutModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    // Initialize collapsed state from localStorage
    if (typeof window !== "undefined") {
      return localStorage.getItem("sidebarCollapsed") === "true";
    }
    return false;
  });
  const setFunded_account_created = useUserStore((state) => state.setFunded_account_created);
  const globalAccountName = useUserStore((state) => state.globalAccountName);
  const is_funded_account_assigned = useUserStore((state) => state.is_funded_account_assigned);
  const setIs_funded_account_assigned = useUserStore((state) => state.setIs_funded_account_assigned);
  const selectedOrFirstAccount = useUserStore((state) => state.selectedOrFirstAccount);
  const setRefreshAccounts = useUserStore((state) => state.setRefreshAccounts);
  const payoutModal = useUserStore((state) => state.fundedModal);
  const setPayoutModal = useUserStore((state) => state.setFundedModal);
  const setLiveModal = useUserStore((state) => state.setLiveModal);
  // console.log('is_funded_account_assigned sidebar', is_funded_account_assigned, globalAccountName);

  const payoutStatus = useUserStore((state) => state.payoutStatus);
  const fundedPopupStatus = useUserStore((state) => state.fundedPopupStatus);
  const isLiveEligible = useUserStore((state) => state.isLiveEligible);
  const isDataFeePaid = useUserStore((state) => state.isDataFeePaid);
  const setAddFundedPopup = useUserStore((state) => state.setAddFundedPopup);

  useEffect(() => {
    const checkSession = () => {
      const loggedStatus = checkLoggedStatus();
      const phoneVerified = getIsPhoneVerified();
      if (!loggedStatus) {
        router.push("/login");
      } else {
        if (!phoneVerified) {
          router.push("/verify");
        }
      }
    };
    checkSession();
  }, [router]);

  const addFundedAcc = async () => {
    handleLoader(true);
    await axios
      .post(
        `${process?.env?.LOCAL_BASE_URI}/tradovate/assign-funded-account/`,
        {
          account_name: globalAccountName,
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      )
      .then((response) => {
        setFunded_account_created(true);
        handleLoader(false);
        // setIsAssignedFunded(false);
        // setIs_funded_account_assigned(false);
        toast.success(response.data.details);
      })
      .catch((error) => {
        handleLoader(false);
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        toast.error(error.response.data.error);
      });
  };

  const handleAddFundedAcc = async () => {
    if (isMobile) onToggleSidebarValue();
    if (selectedOrFirstAccount?.plan?.activation_fee) {
      setPayoutModal(true);
    } else {
      // setShowConfirm(true);
      addFundedAcc();
    }
  };

  const handleLiveModel = () => {
    if (isMobile) onToggleSidebarValue();
    setLiveModal(true);
  };

  const handleTradingAcc = () => {
    setIsPlanShow(!isPlanShow);
    // isNewAcc();
  };

  const handleSignOut = async () => {
    logOut();
    router.push("/login");
  };

  const handleMobileMenuClick = () => {
    const newValue = !childValue;
    setChildValue(newValue);
    onToggleSidebarValue(newValue); // Pass the new value to the parent
  };

  const toggleSidebar = () => {
    const newCollapsed = !collapsed;
    setCollapsed(newCollapsed);
    onToggleSidebarCollapseValue(newCollapsed);
    if (typeof window !== "undefined") {
      localStorage.setItem("sidebarCollapsed", newCollapsed);
    }
  };

  useEffect(() => {
    console.log("payout model useffect");
    if (payoutModal === true) {
      setPayoutModal(false);
      setAddFundedPopup(false);
    }
  }, [fundedPopupStatus]);

  const handleFundedAccountPopup = () => {
    setRefreshAccounts(true);
    setPayoutModal(false);
  };

  const handleConfirm = async () => {
    await addFundedAcc();
    setShowConfirm(false);
  };

  // const handleProfileId = (id) => {
  //     console.log("Received profile ID:", id);
  // };

  return (
    <div className="sidebar-container container">
      <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="close-menu" onClick={handleMobileMenuClick}>
          <i className="fa-solid fa-xmark close-menu"></i>
        </div>
        <button onClick={toggleSidebar} className="toggle-button">
          {collapsed ? <i className="fa-solid fa-chevron-right"></i> : <i className="fa-solid fa-chevron-left" style={{ marginLeft: "0px" }}></i>}
        </button>
        <ul>
          {isPlanShow && (
            <div className="plans-sidebar">
              <div onClick={handleTradingAcc} className="plan-close">
                <i className="fa-solid fa-xmark"></i>
              </div>
              <Plans />
            </div>
          )}
          <li
            style={{
              cursor: "pointer",
              position: "relative",
              marginBottom: "0",
              marginLeft: "-6px",
            }}
          >
            {collapsed && <Image width={45} height={45} src="/assets/img/FFF-new-logo-icon.png" alt="Next-Gen-logo" />}
            {!collapsed && (
              <span className="logo-title">
                {/* <Image width={250} height={50} src="/assets/img/FFF-logo-file.png" alt="logo" /> */}
                <Image
                  src={logo}
                  alt="logo"
                  width={0} // let it auto-scale
                  height={0}
                  style={{ width: "180px", height: "auto" }}
                />
              </span>
            )}
          </li>
          <li>
            {/* <Link target="_blank" href="https://trader-d.tradovate.com/welcome" ><i className="fa-solid fa-rocket"></i> Launch Tradovate</Link> */}
            <button onClick={handleTradingAcc} className="btn btn-gold w-100">
              <i style={{ color: "white" }} className="fa-solid fa-chart-column"></i>{" "}
              {!collapsed && <span style={{ fontWeight: "bold" }}>Start Challenge</span>}
            </button>
          </li>

          {isLiveEligible && !isDataFeePaid && (
            <li>
              <button onClick={handleLiveModel} className="btn btn-gold w-100">
                <i className="fa-solid fa-dollar-sign"></i> {!collapsed && <span style={{ fontWeight: "bold" }}>Live Account Data Fee</span>}
              </button>
            </li>
          )}
          <Link href="/dashboard">
            <li className={path === "/dashboard" ? "active" : ""} style={{ cursor: "pointer", position: "relative" }}>
              <i className="fa-solid fa-house sidebar-icons"></i>{" "}
              {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Dashboard</span>}
            </li>
          </Link>
          {/* <Link href="/announcement"><li className={path === "/announcement" ? "active" : ""} style={{ cursor: "pointer", position: 'relative' }}>
          <button className="btn btn-gold" >
            <i className="fa-solid fa-user-plus sidebar-icons"></i> {!collapsed && <span style={{ position: 'absolute', top: '12px', left: '63px' }}>Add Funded Account</span>}
          </button>
          </li></Link> */}
          {/* {console.log('is_funded_account_assigned sidebar', is_funded_account_assigned)} */}
          {is_funded_account_assigned && (
            <li>
              <button onClick={handleAddFundedAcc} className="btn btn-gold w-100">
                <i
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "18px",
                    marginRight: "5px",
                  }}
                  className="fa-regular fa-square-plus"
                ></i>
                {!collapsed && <span style={{ fontWeight: "bold" }}> Add Funded Account</span>}
              </button>
            </li>
          )}
          <Link href="/profile">
            <li className={path === "/profile" ? "active" : ""} style={{ cursor: "pointer", position: "relative" }}>
              <i className="fa-solid fa-user sidebar-icons"></i>{" "}
              {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Profile</span>}
            </li>
          </Link>
          <Link href="/reset-password">
            <li className={path === "/reset-password" ? "active" : ""} style={{ cursor: "pointer", position: "relative" }}>
              <i className="fa-solid fa-key sidebar-icons"></i>{" "}
              {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Update Password</span>}
            </li>
          </Link>
          {/* <Link href="/trading-profile"><li className={path === "/trading-profile" ? "active" : ""} style={{ cursor: "pointer", position: 'relative' }}>
            <i className="fa-solid fa-chart-simple sidebar-icons"></i> {!collapsed && <span style={{ position: 'absolute', top: '12px', left: '63px' }}>Trading Profile</span>}
          </li></Link> */}
          <Link href="/dashboard/credentials">
            <li className={path === "/dashboard/credentials" ? "active" : ""} style={{ cursor: "pointer", position: "relative" }}>
              <i className="fa-solid fa-lock sidebar-icons"></i>{" "}
              {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Credentials</span>}
            </li>
          </Link>
          <Link href="/dashboard/billings">
            <li className={path === "/dashboard/billings" ? "active" : ""} style={{ cursor: "pointer", position: "relative" }}>
              <i className="fa-solid fa-receipt sidebar-icons"></i>{" "}
              {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Billings</span>}
            </li>
          </Link>
          {/* <Link href="/announcement"><li className={path === "/announcement" ? "active" : ""} style={{ cursor: "pointer", position: 'relative' }}>
            <i className="fa-solid fa-bullhorn sidebar-icons"></i> {!collapsed && <span style={{ position: 'absolute', top: '12px', left: '63px' }}>Announcement</span>}
          </li></Link> */}
          <Link href="/dashboard/payout">
            {payoutStatus && (
              <li className={path === "/dashboard/payout" ? "active" : ""} style={{ cursor: "pointer", position: "relative" }}>
                <i className="fa-solid fa-money-bill-transfer sidebar-icons-payout" style={{ color: "black" }}></i>{" "}
                {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Payout Request</span>}
              </li>
            )}
          </Link>
          {!collapsed && (
            <li className="user-siderbar" style={{ color: "white", marginRight: "10px" }}>
              <Image width={30} height={30} src="/assets/img/avatar.png" alt="avatar" style={{ color: "white", marginRight: "10px" }} />
              {getCustomerUsername()}
            </li>
          )}
          {collapsed && (
            <li style={{ cursor: "pointer", position: "relative" }}>
              <span onClick={handleSignOut}>
                <i className="fa-solid fa-power-off sidebar-icons"></i> {!collapsed && <span>Logout</span>}
              </span>
            </li>
          )}
          {!collapsed && (
            <li style={{ cursor: "pointer", position: "relative" }}>
              <span onClick={handleSignOut} className="">
                <i className="fa-solid fa-power-off sidebar-icons"></i>{" "}
                {!collapsed && <span style={{ position: "absolute", top: "12px", left: "63px" }}>Logout</span>}
              </span>
            </li>
          )}
        </ul>
      </div>

      {/* {
        payoutModal && (
          <FundedAccountModal
            handleFundedAccountPopup={handleFundedAccountPopup}
            selectedOrFirstAccount={selectedOrFirstAccount}
            handleLoader={handleLoader}
          />
        )
      } */}
      {showConfirm && (
        <ConfirmationModal
          show={showConfirm}
          message="Are you sure you want to activate your funded account?"
          onCancel={() => setShowConfirm(false)}
          onConfirm={() => handleConfirm()}
        />
      )}
    </div>
  );
};

export default Sidebar;
