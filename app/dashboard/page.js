"use client";

import React, { useEffect, useState } from "react";
import Plans from "../Components/Subscription/Plans";
import Sidebar from "../Components/Sidebar/Sidebar";
import AccountsList from "../Components/MultipleAccounts/Accounts";
import axios from "axios";
import Balance from "../Components/TradeReport/Balance";
import Table from "../Components/TradeReport/Table";
import LineChart from "../Components/TradeReport/LineChart";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { checkLoggedStatus, getAccessToken, logOut } from "@/utils/auth";
import LoadingSpinner from "../Components/LoadingSpinner";
import FundedAccountModal from "../Components/Popup/FundedPayment/FundedAccountModal";
import LiveAccountModal from "../Components/Popup/LiveAccountModal/LiveAccountModal";
import { useUserStore } from "@/app/stores/userStore";
import { useToast } from "../Components/Toast/ToastProvider";

const Dashboard = () => {
  const toast = useToast()

  const [showPricing, setShowPricing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isNewAcc, setIsNewAcc] = useState(false);
  const [isTrading, setIsTrading] = useState(true);
  const [isPractice, setIsPractice] = useState(true);
  const [accountInfo, setAccountInfo] = useState([]);
  const [balanceData, setBalanceData] = useState([]);
  const [profitDetails, setProfitDetails] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [tradingAccountName, setTradingAccountName] = useState();
  const [practiceAccountName, setPracticeAccountName] = useState();
  const [accountType, setAccountType] = useState();
  const [accountTypeValue, setAccountTypeValue] = useState();
  const [showSidebar, setShowSidebar] = useState(false);
  const [isMobile, setIsMobile] = useState(true);
  const [notifyAccountChanges, setNotifyAccountChanges] = useState([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [isDynamicValue, setIsDynamicValue] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const setWorthyPaymentFailed = useUserStore((state) => state.setWorthyPaymentFailed);

  const setIsDataFeePaid = useUserStore((state) => state.setIsDataFeePaid);
  const setIsLiveEligible = useUserStore((state) => state.setIsLiveEligible);

  const router = useRouter();
  const setIs_funded_account_assigned = useUserStore((state) => state.setIs_funded_account_assigned);
  const setGlobalAccountName = useUserStore((state) => state.setGlobalAccountName);
  const globalAccountName = useUserStore((state) => state.globalAccountName);
  const funded_account_created = useUserStore((state) => state.funded_account_created);
  const is_funded_account_assigned = useUserStore((state) => state.is_funded_account_assigned);

  useEffect(() => {
    getAccountData("trading");
    setTimeout(() => {
      setIs_funded_account_assigned(false);
    }, 3000);
    // handleCheckFundedAcc(globalAccountName)
  }, [funded_account_created]);

  // redirecting if session exists
  useEffect(() => {
    setWorthyPaymentFailed("no");
    const checkSession = () => {
      const loggedStatus = checkLoggedStatus();
      if (!loggedStatus) {
        router.push("/login");
      } else {
        setIsPageLoading(false); // Allow rendering if not logged in.
      }
    };
    checkSession();
  }, [router]);

  const handleStartNow = () => {
    setShowPricing(true);
  };

  const handleLoader = (state) => {
    setIsPageLoading(state);
  };

  const checkTradingAccount = () => {
    // console.log('checktrading account from dashboard');
    setIsPractice(false);
    setIsTrading(true);
    getAccountData("practice");
  };

  const checkPracticeAccount = () => {
    // console.log('checkPractice account from dashboard');
    setIsPractice(true);
    setIsTrading(false);
    getAccountData("trading");
  };

  const handleCheckFundedAcc = (accName, open_funded_account = false) => {
    // console.log('handleCheckFundedAcc above if',open_funded_account, accName, !accountInfo.account_name);
    if (open_funded_account) {
      // console.log('handleCheckFundedAcc within if',accName, open_funded_account);
      setTimeout(() => {
        // setIs_funded_account_assigned(false);
        setIs_funded_account_assigned(true);
      }, 3000);
      setGlobalAccountName(accName);
      return;
    }
    // console.log(accountInfo);
    const result = !accountInfo.account_name && accountInfo.filter((account) => account?.account_name === accName);
    // console.log(result);
    setIs_funded_account_assigned(result[0]?.open_funded_account);
    // setIs_funded_account_assigned(true);
    setGlobalAccountName(accName);
  };

  const getAccountData = async (accountType = "trading") => {
    // /tradovate/accounts/trading
    await axios
      .get(`${process?.env?.LOCAL_BASE_URI}/tradovate/accounts/${accountType}/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setAccountInfo(response?.data?.details);
        if (accountType === "trading") {
          const separatedNotifications = response?.data?.details
            .filter((account) => account?.notifications.length > 0)
            .flatMap((account) =>
              account?.notifications.map((notification) => ({
                account_name: account?.account_name,
                account_id: account?.account_id,
                account_type: account?.account_type,
                active: account?.active,
                id: account?.id,
                is_practice_account: account?.is_practice_account,
                status: account?.status,
                notifications: [notification],
              }))
            );
          setNotifyAccountChanges(separatedNotifications);
        }

        // console.log('getAccountData above if',response.data.details, response?.data?.details.length, response?.data?.details[0]?.open_funded_account);
        if (response?.data?.details.length > 0) {
          // console.log('getAccountData within if',response.data.details, response?.data?.details.length, response?.data?.details[0]?.open_funded_account);
          if (response?.data?.details[0]?.open_funded_account) {
            handleCheckFundedAcc(response?.data?.details[0]?.account_name, response?.data?.details[0]?.open_funded_account);
          }
        }

        if (accountType === "trading") {
          checkAccountStatusChangeNotification(response?.data?.details);
          if (tradingAccountName === undefined) {
            handleFetchAccountData(
              response?.data?.details.length > 0 && response?.data?.details[0]?.account_name,
              "trading",
              response?.data?.details[0]?.account_type
            );
          } else {
            handleFetchAccountData(tradingAccountName, "trading");
          }
        }

        if (accountType === "practice") {
          handleFetchAccountData(response?.data?.details?.account_name, "practice", response?.data?.details?.account_type);
        }
        // }
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  const handleFetchAccountData = async (accountName, accountType, accounttypevalue) => {
    // console.log('handleFetchAccountData ===>', accountName, accountType, accounttypevalue);

    if (accountName) {
      setIsSwitching(true);
    }

    if (accountType === "trading") {
      setTradingAccountName(accountName);
      handleCheckFundedAcc(accountName);
    }
    if (accountType === "practice") {
      setPracticeAccountName(accountName);
    }
    setAccountType(accountType);
    setAccountTypeValue(accounttypevalue);

    if (accountName) {
      await axios
        .post(
          `${process?.env?.LOCAL_BASE_URI}/tradovate/report/`,
          {
            account_name: accountName,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          setIsSwitching(false);
          setIsDynamicValue(!isDynamicValue);
          setTableData(response?.data?.details?.daily_general);
          setProfitDetails(response?.data?.details?.profit_details);
          setBalanceData(response?.data?.details?.account_balance);
        })
        .catch((error) => {
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          console.log(error);
          setIsSwitching(false);
          toast.error(error?.response?.data?.error);
        });
    }
  };
  // const [payoutModal, setPayoutModal] = useState(false);
  const payoutModal = useUserStore((state) => state.fundedModal);
  const setPayoutModal = useUserStore((state) => state.setFundedModal);
  const liveModal = useUserStore((state) => state.liveModal);
  const setLiveModal = useUserStore((state) => state.setLiveModal);
  const selectedOrFirstAccount = useUserStore((state) => state.selectedOrFirstAccount);
  const setRefreshAccounts = useUserStore((state) => state.setRefreshAccounts);

  const handleFundedAccountPopup = () => {
    setRefreshAccounts(true);
    setPayoutModal(false);
  };

  const handleLiveAccountPopup = () => {
    checkUserSubscriptionStatus();
    setLiveModal(false);
  };

  // get only object has to be used for notification
  const checkAccountStatusChangeNotification = async (accountData) => {
    let retrievedAccountData = JSON.parse(localStorage.getItem("accountInfoData"));

    let changedStatusObjects = [];

    // Mapping data2 by account_id for quick lookup
    let accountDataMap = {};
    if (retrievedAccountData) {
      retrievedAccountData.forEach((obj) => {
        accountDataMap[obj.account_id] = obj;
      });

      // Compare retrievedAccountData with accountData
      accountData.forEach((obj11) => {
        let obj2 = accountDataMap[obj11.account_id];
        if (obj2 && obj11.status !== obj2.status) {
          changedStatusObjects.push(obj11);
        }
      });
    }

    // console.log(changedStatusObjects);
    setNotifyAccountChanges(changedStatusObjects);
  };

  const checkUserSubscriptionStatus = async () => {
    axios
      .get(`${process?.env?.LOCAL_BASE_URI}/subscription/user-status/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        if (response?.data?.details === "Subscribed") {
          setIsSubscribed(true);
        }
        setIsDataFeePaid(response?.data?.is_data_fee_paid);
        setIsLiveEligible(response?.data?.is_live_eligible);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          console.log("user-status", error, error.response.data.code);
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  // Sidebar Collapse or Expand keeps in memory
  const defaultSidebarCollapse = () => {
    setIsCollapsed(JSON.parse(localStorage.getItem("sidebarCollapsed")));
  };

  // const getCsrf_Token = async() => {

  // }

  useEffect(() => {
    // getCsrf_Token()

    // function callinn
    checkMobile();
    checkUserSubscriptionStatus();
    checkPracticeAccount();
    // getAccountData();
    // notification();
    defaultSidebarCollapse();
  }, []);

  const handleMobileMenuClick = () => {
    setShowSidebar(!showSidebar);
  };

  const handleIsNewAcc = () => {
    setIsNewAcc(true);
  };

  const handleMobileValue = () => {
    setIsMobile(!isMobile);
  };

  const handleIsCollapse = (newState) => {
    setIsCollapsed(newState);
  };

  const checkMobile = async () => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const mobile =
      /android|avantgo|blackberry|bada\/|bb|blazer|compal|elaine|fennec|hiptop|iemobile|iphone|ipod|iris|kindle|lge|maemo|midp|mmp|mobile|netfront|opera m(ob|in)i|palm(os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.browser|up\.link|vodafone|wap|windows ce|xda|xiino/i.test(
        userAgent
      );

    if (!mobile) {
      setIsMobile(false);
    } else {
      setShowSidebar(true);
    }
  };

  const handleNotificationClose = async (itemId) => {
    axios
      .patch(`${process?.env?.LOCAL_BASE_URI}/core/notifications/read/${itemId}`, null, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        const updatedNotificationAccountChanges = notifyAccountChanges.filter((account) => {
          return !account?.notifications.some((notification) => notification.id === itemId);
        });

        setNotifyAccountChanges(updatedNotificationAccountChanges);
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
    <>
      {isPageLoading && (
        <div className="svg-wrapper">
          <LoadingSpinner />
        </div>
      )}
      {!isPageLoading && (
        <div className="container dashboard-container">
          {isSwitching && (
            <div className="switching-account">
              <div className="loader-popup position-relative">
                <br />
                Please Wait...
                <div className="btn-loading-page-center"></div>
              </div>
            </div>
          )}
          <div className="row vh-100">
            <div className={`${isCollapsed ? "col-md-1" : "col-md-2"} column col-sm-12 dash-left`}>
              <div className="burger-menu" onClick={handleMobileValue}>
                <i className="fa-solid fa-bars"></i> Menu
              </div>

              {!isMobile && (
                <Sidebar
                  isNewAcc={handleIsNewAcc}
                  onToggleSidebarValue={handleMobileValue}
                  onToggleSidebarCollapseValue={handleIsCollapse}
                  handleLoader={handleLoader}
                  isMobile={showSidebar}
                />
              )}
            </div>

            <div className={`${isCollapsed ? "col-md-11" : "col-md-10"} column col-sm-12 dash-right dashboard-right`}>
              <ul className="notification-box">
                {notifyAccountChanges.length > 0 &&
                  notifyAccountChanges.map((item) => (
                    <>
                      {item?.notifications.length > 0 &&
                        !item?.notifications[0]?.is_read &&
                        item?.notifications[0]?.notification_type === "Subscription Expiry Reminder" && (
                          <li key={item?.id} className="reminder">
                            <span className={`notification-msg`}>
                              Your Trading Challenge {item?.account_name} rebill date is in 7 days. You can manage your subscription on your Billing
                              page.{" "}
                              <Link href="/dashboard/billings">
                                <u>here</u>
                              </Link>{" "}
                            </span>
                            <span className="notification-close" onClick={() => handleNotificationClose(item?.notifications[0]?.id)}>
                              <i className="fa-solid fa-circle-xmark"></i>
                            </span>
                          </li>
                        )}

                      {item?.notifications.length > 0 &&
                        !item?.notifications[0]?.is_read &&
                        item?.notifications[0]?.notification_type === "Rule Break" && (
                          <li key={item?.id} className="broken">
                            <span className={`notification-msg`}>
                              A rule was broken on {item?.account_name}. You can reset your account if you are ready to be re-evaluated for a Funded
                              Account.{" "}
                            </span>
                            <span className="notification-close" onClick={() => handleNotificationClose(item?.notifications[0]?.id)}>
                              <i className="fa-solid fa-circle-xmark"></i>
                            </span>
                          </li>
                        )}

                      {item?.notifications.length > 0 &&
                        !item?.notifications[0]?.is_read &&
                        item?.notifications[0]?.notification_type === "Fffunded Rule Break" && (
                          <li key={item?.id} className="fffunded-broken broken">
                            <span className={`notification-msg`}>
                              A rule was broken on {item?.account_name}.{" "}
                              <Link href="/dashboard/billings">
                                <u>here</u>
                              </Link>{" "}
                            </span>
                            <span className="notification-close" onClick={() => handleNotificationClose(item?.notifications[0]?.id)}>
                              <i className="fa-solid fa-circle-xmark"></i>
                            </span>
                          </li>
                        )}

                      {item?.notifications.length > 0 &&
                        !item?.notifications[0]?.is_read &&
                        item?.notifications[0]?.notification_type === "Account Close" && (
                          <li key={item?.id} className="account-closed broken">
                            <span className={`notification-msg`}>{item?.account_name} has been closed manually. </span>
                            <span className="notification-close" onClick={() => handleNotificationClose(item?.notifications[0]?.id)}>
                              <i className="fa-solid fa-circle-xmark"></i>
                            </span>
                          </li>
                        )}

                      {item?.notifications.length > 0 &&
                        !item?.notifications[0]?.is_read &&
                        item?.notifications[0]?.notification_type === "Subscription Cancelled" && (
                          <li key={item?.id} className="subscription-cancelled broken">
                            <span className={`notification-msg`}>Subscription for {item?.account_name} has been cancelled. </span>
                            <span className="notification-close" onClick={() => handleNotificationClose(item?.notifications[0]?.id)}>
                              <i className="fa-solid fa-circle-xmark"></i>
                            </span>
                          </li>
                        )}
                    </>
                  ))}
              </ul>
              {/* </div> */}

              <div className="container pt-4 account-container">
                <AccountsList
                  onAccountName={handleFetchAccountData}
                  accountInfo={accountInfo}
                  checkTradingAccount={checkTradingAccount}
                  checkPracticeAccount={checkPracticeAccount}
                />
              </div>
              {isNewAcc && <Plans />}

              {isPractice && (
                <div>
                  {!isSubscribed && (
                    <div>
                      {!showPricing ? (
                        <div className="text-center price-container-dashboard col-md-6 mt-5">
                          <div style={{ color: "white" }}>Get started in your new Trading Evaluation Today.</div>
                          <button onClick={handleStartNow} className="btn btn-primary mt-4">
                            Start Now
                          </button>
                        </div>
                      ) : (
                        <Plans />
                      )}
                    </div>
                  )}
                </div>
              )}
              {(isSubscribed || !isPractice) && (
                // <div className={`trade-report py-5  my-3 ${!isPractice ? 'trading-practice' : 'trading-trading'} `} >
                <div className="trade-report py-5  my-3">
                  <Balance
                    // isPractice={isPractice}
                    balanceData={balanceData}
                    accountName={accountType === "trading" ? tradingAccountName : practiceAccountName}
                    // accountType={accountType}
                    // profitDetails={profitDetails}
                    accountTypeValue={accountTypeValue}
                    accountInfo={accountInfo}
                  />
                </div>
              )}

              {(isSubscribed || !isPractice) && (
                <div className="mt-5">
                  <LineChart
                    isPractice={isPractice}
                    accountName={accountType === "trading" ? tradingAccountName : practiceAccountName}
                    accountType={accountType}
                    accountTypeValue={accountTypeValue}
                    dynamicValue={isDynamicValue}
                  />
                </div>
              )}

              {tableData.length > 0 && (
                <div>
                  {(isSubscribed || !isPractice) && (
                    <div className="my-5 account-table-box">
                      <Table isPractice={isPractice} tableData={tableData} />
                    </div>
                  )}
                </div>
              )}

              {payoutModal && (
                <FundedAccountModal
                  handleFundedAccountPopup={handleFundedAccountPopup}
                  selectedOrFirstAccount={selectedOrFirstAccount}
                  handleLoader={handleLoader}
                />
              )}

              {liveModal && (
                <LiveAccountModal
                  handleLiveAccountPopup={handleLiveAccountPopup}
                  selectedOrFirstAccount={selectedOrFirstAccount}
                  handleLoader={handleLoader}
                />
              )}

              <div className="text-center py-3">
                <div className="" style={{ fontSize: "14px", color: "white" }}>
                  If you have any questions about our program, feel free to contact us via email at{" "}
                </div>
                <div className="" style={{ fontSize: "14px", color: "white" }}>
                  <a href="mailto:support@fundedfuturesfamily.com" target="_blank" style={{ fontSize: "14px", fontWeight: "bold" }}>
                    {" "}
                    support@fundedfuturesfamily.com.
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
