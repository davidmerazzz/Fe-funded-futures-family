import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import WorthyPayment from "../Payment/WorthyPayment";
import OldWorthyPayment from "../Payment/OldWorthyPayment";
import WorthyPaymentSavedCard from "../Payment/WorthyPaymentSavedCard";
import OldWorthyPaymentSavedCard from "../Payment/OldWorthyPaymentSavedCard";
import { useUserStore } from "@/app/stores/userStore";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";
import PayPalButton from "../Payment/PaypalPayment";
// import tradingAccountList from '@/app/stores/tradingAccountList';
import PaypalPaymentFreeAccount from "../Payment/PaypalPaymentFreeAccount";
import { useToast } from "../Toast/ToastProvider";

const Accounts = ({ checkTradingAccount, checkPracticeAccount, accountInfo = [], onAccountName }) => {
  // let store = tradingAccountList()
  // let {tradingList} = store;
  const toast = useToast();
  const paymentStatus = useUserStore((state) => state.paymentStatus);
  const router = useRouter();
  const [caretUp, setCaretUp] = useState(false);
  const [popupCaretUp, setPopupCaretUp] = useState(false);
  const [selectedCard, setSelectedCard] = useState("");
  const [selectedAccount, setSelectedAccount] = useState([]);
  const [accountName, setAccountName] = useState();
  const [accountTypeValue, setAccountTypeValue] = useState();
  const [accountStatus, setAccountStatus] = useState();
  const [cards, setCards] = useState([]);
  const [isPayoutPopup, setIsPayoutPopup] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [isOneAccountOnly, setIsOneAccountOnly] = useState(false);
  const [isTradingAccount, setIsTradingAccount] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [accountsId, setAccountsId] = useState();
  const [expressAccount, setExpressAccount] = useState(false);
  const [firstAccountInfo, setFirstAccountInfo] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [profileId, setProfileId] = useState();
  const [showSavedCard, setShowSavedCard] = useState(true);
  const [dropdownAccountInfo, setDropdownAccountInfo] = useState([]);
  const [isPracticeAccountBtnDisabled, setIsPracticeAccountBtnDisabled] = useState(true);
  const [isResetAllowed, setIsResetAllowed] = useState(false);
  const [deleteAccountPopup, setdeleteAccountPopup] = useState(false);
  const [subscriptionId, setSubscriptionId] = useState(null);
  const [accountId, setAccountId] = useState(null);
  const [dropdownAccountState, setDropdownAccountState] = useState("open");
  const [newAccountInfo, setNewAccountInfo] = useState([]);
  const [accountInfoAfterRemoved, setAccountInfoAfterRemoved] = useState([]);
  const [resetCount, setResetCount] = useState(null);

  const setGlobalAccountName = useUserStore((state) => state.setGlobalAccountName);
  const setGlobalAccountInfo = useUserStore((state) => state.setGlobalAccountInfo);
  const setPayoutStatus = useUserStore((state) => state.setPayoutStatus);
  const setProfit = useUserStore((state) => state.setProfit);
  const amountAfterAppliedCoupon = useUserStore((state) => state.amountAfterAppliedCoupon);
  const coupon_code = useUserStore((state) => state.coupon);
  const setSelectedOrFirstAccount = useUserStore((state) => state.setSelectedOrFirstAccount);
  const selectedOrFirstAccount = useUserStore((state) => state.selectedOrFirstAccount);
  const setUserCards = useUserStore((state) => state.setUserCards);
  const refreshAccounts = useUserStore((state) => state.refreshAccounts);
  const setRefreshAccounts = useUserStore((state) => state.setRefreshAccounts);
  const setIs_funded_account_assigned = useUserStore((state) => state.setIs_funded_account_assigned);

  const toggleWorthyForm = () => {
    setShowSavedCard(!showSavedCard);
  };

  useEffect(() => {
    getAccountDataOnRemove();
  }, [refreshAccounts]);

  const getCards = async () => {
    axios
      .get(`${process?.env?.LOCAL_BASE_URI}/subscription/cards-list/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setCards(response?.data);
        setSelectedCard(response?.data[0]);
        setUserCards(response?.data);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  useEffect(() => {
    getCards();
    const excludedClasses = ["acc-dropdown-box", "acc-dropdown-popup-list", "dropdown-popup"];
    const handleClick = (event) => {
      // Check if the clicked element or any of its parents has any of the excluded classes
      const isExcluded = excludedClasses.some((className) => event.target.closest(`.${className}`));
      if (isExcluded) {
        return;
      }
      if (!isExcluded) {
        handleDropDown(false);
        const elementsToHide = document.querySelectorAll(".acc-dropdown-popup-list");
        elementsToHide.forEach((element) => {
          element.style.display = "none";
        });
      }
    };

    document.body.addEventListener("click", handleClick);
    // Cleanup event listener on component unmount
    return () => {
      document.body.removeEventListener("click", handleClick);
    };
  }, []);

  const handleCheckboxChange = () => {
    setIsChecked(!isChecked);
  };

  const handleDropDown = (status) => {
    setCaretUp(status);
    // setCaretUp(true);
  };

  const checkIsExpressAccount = (accountName) => {
    // const containsSubstring = String(accountName).includes("FFFUNDED");
    const filterAccount = accountInfo.filter((item) => item.account_name === accountName);
    // console.log("checkIsExpressAccount filterAccount", containsSubstring, filterAccount);
    if (filterAccount[0]?.status === "Passed") {
      console.log("checkIsExpressAccount coming into if");
      setExpressAccount(true);
    } else {
      console.log("checkIsExpressAccount coming into else");
      setExpressAccount(false);
    }
  };

  useEffect(() => {
    // Initialize Bootstrap tooltips after the component mounts
    const bootstrap = require("bootstrap/dist/js/bootstrap.bundle.min.js");
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => {
      new bootstrap.Tooltip(el);
    });
  }, [resetCount, isResetAllowed]);

  useEffect(() => {
    if (accountInfo?.is_practice_account) {
      setIsResetAllowed(true);
    } else {
      setIsResetAllowed(false);
    }
    // console.log("accountInfo.length", accountName);
    if (accountInfo.length > 0) {
      // setNewAccountInfo(accountInfo);
      setFirstAccountInfo(accountInfo[0]?.remaining_resets);
      // setResetCount(accountInfo[0]);
      setGlobalAccountName(accountInfo[0]?.account_name);
      setGlobalAccountInfo(accountInfo[0]);
      setPayoutStatus(accountInfo[0]?.is_payout_enabled);
      setProfit(accountInfo[0]?.profit);
      if (accountName !== undefined) {
        const filterAccount = accountInfo.filter((item) => item.account_name === accountName);
        console.log("accountName !== undefined", filterAccount);
        // String(accountName).includes("FFFUNDED") ? setExpressAccount(true) : setExpressAccount(false);
        setResetCount(filterAccount[0]?.remaining_resets);
      } else {
        // String(accountInfo[0]?.account_name).includes("FFFUNDED") ? setExpressAccount(true) : setExpressAccount(false);
        setSelectedAccount(accountInfo[0]);
        setResetCount(accountInfo[0]?.remaining_resets);
      }
      // if (accountInfo[0]?.status === "Trading") {
      //   setExpressAccount(true);
      // }
      handleOpenClose("open", accountInfo);
      setSelectedOrFirstAccount(accountInfo[0]);
    }
  }, [accountInfo]);

  const handleDropdownData = (item) => {
    // setCaretUp(false);
    console.log("handleDropdownData", item);
    setResetCount(item?.remaining_resets);
    checkIsExpressAccount(item?.account_name);
    setAccountsId(item?.account_id);
    setSelectedAccount(item);
    setSelectedOrFirstAccount(item);
    setAccountName(item?.account_name);
    setAccountStatus("trading");
    setAccountTypeValue(item?.account_type);
    onAccountName(item?.account_name, "trading", item?.account_type);
    // global variable
    setGlobalAccountName(item?.account_name);
    setGlobalAccountInfo(item);
    setPayoutStatus(item?.is_payout_enabled);
    setProfit(item?.profit);
    setTimeout(() => {
      handleDropDown(false);
    }, 1000);
  };

  const handlePopupDropDown = () => {
    setPopupCaretUp(!popupCaretUp);

    const elementsToHide = document.querySelectorAll(".acc-dropdown-popup-list");
    elementsToHide.forEach((element) => {
      element.style.display = "block";
    });
  };
  const handlePopupDropdownData = (item) => {
    setSelectedCard(item);
  };

  const beginGtmResetEvent = async () => {
    if (typeof window !== "undefined") {
      const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000);
      dataLayer = dataLayer || [];
      let accountType, account_id, amount;
      if (Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0) {
        accountType = selectedAccount?.account_type.match(/\d+/)[0];
        account_id = selectedAccount?.account_id;
        amount = selectedAccount?.plan?.reset_fee;
      } else {
        accountType = firstAccountInfo?.account_type.match(/\d+/)[0];
        account_id = firstAccountInfo?.account_id;
        amount = firstAccountInfo?.plan?.reset_fee;
      }
      dataLayer.push({
        event: "begin_reset",
        items: [
          {
            item_id: `bc_${randomSevenDigitNumber}`,
            item_name: `plan_${accountType}k`,
            account_type: `${accountType}K Trading Combine`,
            account_id: accountId,
            currency: "USD",
            amount: amount,
            quantity: 1,
          },
        ],
      });
    }
  };

  const handlePayoutPopup = () => {
    setIsPayoutPopup(!isPayoutPopup);
    beginGtmResetEvent();
  };

  const handleTradingAccountPractice = () => {
    // {accountInfo?.is_practice_account && (
    // setExpressAccount(false);
    setExpressAccount(false);
    setIsTradingAccount(false);
    checkTradingAccount();
  };

  const handleTradingAccountTrading = () => {
    setIsTradingAccount(true);
    onAccountName(accountName, accountStatus, accountTypeValue);
    checkPracticeAccount();
  };

  const handleProfileId = (data) => {
    setProfileId(data);
    Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0 ? handleReset(selectedAccount, data) : handleReset(firstAccountInfo, data);
  };

  const handleReset = async (practiceAccount, profileId = null) => {
    setIsLoading(true);
    // console.log("practiceAccountpracticeAccount", practiceAccount);

    // this console shows account type is practice or trading can be any
    // console.log("practiceAccountpracticeAccount", practiceAccount);

    await axios
      .post(
        `${process?.env?.LOCAL_BASE_URI}/tradovate/account-reset/`,
        {
          account_id: practiceAccount?.account_id,
          reset_type: "practice",
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      )
      .then((response) => {
        setIsLoading(false);
        toast.success("Your Account has been Reset!");
        handlePayoutPopup();
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        setIsLoading(false);
        toast.error(error?.response?.data?.error);
        handlePayoutPopup();
      });
  };

  const handleOpenClose = (dropdownState, list = []) => {
    let accountList = [];

    if (list.length > 0) {
      accountList = list;
      setAccountInfoAfterRemoved(list);
    } else {
      accountList = accountInfoAfterRemoved.length > 0 ? accountInfoAfterRemoved : accountInfo;
    }

    accountList.length > 1 ? setIsOneAccountOnly(false) : setIsOneAccountOnly(true);
    setDropdownAccountState(dropdownState);

    if (dropdownState === "open" && accountList.length > 1) {
      const open = accountList.filter((item) => item?.status === "Trading" || item?.status === "Locked");
      setDropdownAccountInfo(open);
      if (open.length === 0) {
        console.warn("No Open Value Found!");
      }
    } else if (dropdownState === "close" && accountList.length > 1) {
      const close = accountList.filter((item) => item?.status === "Closed");
      setDropdownAccountInfo(close);
      if (close.length === 0) {
        console.warn("No Closed Value Found!");
      }
    } else if (dropdownState === "passed" && accountList.length > 1) {
      const passed = accountList.filter((item) => item?.status === "Passed");
      setDropdownAccountInfo(passed);
      if (passed.length === 0) {
        console.warn("No Passed Value Found!");
      }
    }
  };

  const handleDeleteAccountPopup = (subscriptionID = "", btnType = "") => {
    setdeleteAccountPopup(!deleteAccountPopup);
    if (subscriptionID !== "") {
      setAccountId(subscriptionID);
    }
    if (btnType === "yes") {
      handleDeleteAccount(subscriptionID);
    }
  };

  const handleDeleteAccount = async (account_name = null) => {
    if (account_name === null) {
      toast.error("account name not found!", {
        position: "top-center",
        duration: 5000,
      });
      return;
    }
    try {
      await axios
        .post(
          `${process?.env?.LOCAL_BASE_URI}/tradovate/account/remove/`,
          {
            account_name: account_name,
          },
          {
            headers: { Authorization: `Bearer ${getAccessToken()}` },
          }
        )
        .then((response) => {
          toast.success(response?.data?.details);
          handleDropDown(false);
          getAccountDataOnRemove();
        });
    } catch (error) {
      toast.error(error?.response?.data?.error?.errorText);
      handleDropDown(false);
      console.error("Error canceling account:", error);
    }
  };

  // using /tradovate/accounts/trading
  const getAccountDataOnRemove = async () => {
    // /tradovate/accounts/trading
    await axios
      .get(`${process?.env?.LOCAL_BASE_URI}/tradovate/accounts/trading/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        // handleOpenClose("close", response?.data?.details);
        handleOpenClose("open", response?.data?.details);
        setSelectedAccount(response?.data?.details[0] || []);
        setIs_funded_account_assigned(false);
        setResetCount(response?.data?.details[0]?.remaining_resets);
        setExpressAccount(response?.data?.details[0]?.status === "Trading" || response?.data?.details[0]?.status === "Closed" ? false : true);
        if (refreshAccounts) setRefreshAccounts(false);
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
      {/* Delete Account */}
      {deleteAccountPopup && (
        <div className="removePopupContainer">
          <div className="confirmation-container">
            <div style={{ textAlign: "center" }} className="mt-2 mb-4">
              Are you sure you want to remove this account from Tradovate? Please note that once removed, the account will be permanently deleted from
              both the FFF dashboard and Tradovate. Additionally, any subscriptions associated with the account will be canceled immediately.
            </div>
            <div className="button-container d-flex">
              <button className="btn btn-primary" onClick={() => handleDeleteAccountPopup(accountId, "yes")} style={{ width: "100px" }}>
                Yes
              </button>
              <button className="btn btn-primary" onClick={() => handleDeleteAccountPopup(accountId, "no")} style={{ width: "100px" }}>
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {isPayoutPopup && (
        <div className="payout-popup">
          <div className="top-popup">
            {!accountInfo?.is_practice_account && <h3 className="text-center">Order Details</h3>}
            {accountInfo?.is_practice_account && <h3 className="text-center mb-5">Reset Practice Account</h3>}
            <div className="close-popup" onClick={handlePayoutPopup}>
              <i className="fa-solid fa-xmark"></i>
            </div>
          </div>
          <div className="middle-popup">
            {!accountInfo.is_practice_account && (
              <h5 className="text-center my-3">
                <strong>Please log out of your platform before proceeding with a Reset.</strong>
              </h5>
            )}

            {accountInfo?.is_practice_account && (
              <div>
                <div className="text-center">
                  <div>Upon completion of this reset, your Practice Account</div>
                  <div>balance and rules will be reset.</div>
                </div>
              </div>
            )}

            {!accountInfo.is_practice_account &&
              (String(selectedAccount?.account_name || firstAccountInfo?.account_name).includes("FFFUNDED") ? (
                <div>
                  <div className="text-center">
                    Upon completion of this transaction, your Funded Account{" "}
                    {selectedAccount?.account_name !== undefined ? selectedAccount?.account_name : firstAccountInfo?.account_name} will be reset to a
                    fresh starting balance.{" "}
                  </div>
                  <div className="text-center mt-3">
                    All previous trading data and account history will be cleared—excluding your current payout stage, which will remain unchanged.
                  </div>
                  <div className="text-center mt-3">
                    This reset allows you to continue progressing through your payout structure without interruption.
                  </div>
                  <div className="text-center mt-3">
                    The reset fee is separate from any other platform or service fees and does not affect your payout eligibility or progression.
                  </div>
                  <div className="d-flex justify-content-around mt-3">
                    <div>Funded Account Reset</div>
                    <div>${Object.keys(selectedAccount).length > 0 ? selectedAccount?.plan?.reset_fee : firstAccountInfo?.plan?.reset_fee}</div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-center">
                    Upon completion of this transaction, no prior trading data will count toward your evaluation for the account{" "}
                    {selectedAccount?.account_name !== undefined ? selectedAccount?.account_name : firstAccountInfo?.account_name}. Your account
                    balance and rules will be reset, and your new account will become eligible for funding.
                  </div>
                  <div className="text-center mt-3">
                    The Reset is in addition to your monthly Trading Challenge fee and will not impact your monthly billing amount or date.
                  </div>
                  <div className="d-flex justify-content-around mt-3">
                    <div>{Object.keys(selectedAccount).length > 0 ? selectedAccount?.account_type : firstAccountInfo?.account_type} Reset</div>
                    <div>${Object.keys(selectedAccount).length > 0 ? selectedAccount?.plan?.reset_fee : firstAccountInfo?.plan?.reset_fee}</div>
                  </div>
                </div>
              ))}

            {!accountInfo?.is_practice_account && (
              <div className="mt-3 mb-3">
                <input type="checkbox" checked={isChecked} onChange={handleCheckboxChange} />
                <span className="ml-4 mb-2">
                  {" "}
                  I have read and agree with the{" "}
                  {!String(selectedAccount?.account_name || firstAccountInfo?.account_name).includes("FFFUNDED") && (
                    <>
                      <a target="_blank" href="https://intercom.help/funded-futures-family/en/collections/10893243-rules">
                        Trading Challenge Rules
                      </a>{" "}
                      and
                    </>
                  )}
                  <a target="_blank" href="https://www.fundedfuturesfamily.com/terms-conditions">
                    {" "}
                    Term and conditions.
                  </a>{" "}
                </span>
              </div>
            )}

            {!accountInfo?.is_practice_account && (
              <div>
                {/* {paymentStatus !== "yes" && ( */}
                <div className="saved-card-button position-relative mb-5">
                  <button className="btn btn-primary btn-swap" style={{ marginBottom: "10px", padding: "7px 35px" }} onClick={toggleWorthyForm}>
                    {showSavedCard && <span>Choose Saved Card</span>}
                    {!showSavedCard && <span>Subscribe with New Card</span>}
                  </button>
                  <hr />
                  {/* <div className='or-text' style={{ color: "white", fontSize: "16px" }}><i className="fa-solid fa-rotate"></i></div> */}
                </div>
                {/* )} */}

                {/* {selectedAccount.accountType} fake paypal button */}
                {paymentStatus === "yes" && amountAfterAppliedCoupon === 0 && (
                  <PaypalPaymentFreeAccount
                    account_id={selectedAccount?.account_id !== undefined ? selectedAccount?.account_id : firstAccountInfo?.account_id}
                    accountType={
                      Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0
                        ? selectedAccount?.account_type.match(/\d+/)[0]
                        : firstAccountInfo?.account_type.match(/\d+/)[0]
                    }
                    formType="reset"
                    amount={
                      Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0
                        ? selectedAccount?.plan?.reset_fee
                        : firstAccountInfo?.plan?.reset_fee
                    }
                    coupon_code={coupon_code}
                    onResetSuccess={handlePayoutPopup}
                  />
                )}

                {paymentStatus === "yes" && amountAfterAppliedCoupon !== 0 && (
                  <>
                    <br />
                    <PayPalButton
                      isChecked={isChecked}
                      accountName={selectedAccount?.account_name || firstAccountInfo?.account_name}
                      accountType={
                        Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0
                          ? selectedAccount?.account_type.match(/\d+/)[0]
                          : firstAccountInfo?.account_type.match(/\d+/)[0]
                      }
                      account_id={selectedAccount?.account_id !== undefined ? selectedAccount?.account_id : firstAccountInfo?.account_id}
                      amount={
                        Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0
                          ? selectedAccount?.plan?.reset_fee
                          : firstAccountInfo?.plan?.reset_fee
                      }
                      onResetSuccess={handlePayoutPopup}
                      formType="reset"
                    />
                    <br />
                  </>
                )}

                {showSavedCard && (
                  <div>
                    {/* {console.log('selectedAccount', selectedAccount, firstAccountInfo)} */}
                    {Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0 ? (
                      <OldWorthyPayment
                        isChecked={isChecked}
                        accountType={selectedAccount?.account_type}
                        accountName={selectedAccount?.account_name}
                        account_id={selectedAccount?.account_id}
                        amount={selectedAccount?.plan?.reset_fee}
                        formType="reset"
                        onSendProfileId={handleProfileId}
                        onResetSuccess={handlePayoutPopup}
                        planId={selectedAccount?.plan?.plan_id}
                      />
                    ) : (
                      <OldWorthyPayment
                        isChecked={isChecked}
                        accountType={firstAccountInfo?.account_type}
                        accountName={firstAccountInfo?.account_name}
                        account_id={firstAccountInfo?.account_id}
                        amount={firstAccountInfo?.plan?.reset_fee}
                        planId={selectedAccount?.plan?.plan_id}
                        formType="reset"
                        onSendProfileId={handleProfileId}
                        onResetSuccess={handlePayoutPopup}
                      />
                    )}
                  </div>
                )}
                {!showSavedCard && (
                  <div>
                    {Object.keys(selectedAccount).length > 0 || selectedAccount.length > 0 ? (
                      <OldWorthyPaymentSavedCard
                        isChecked={isChecked}
                        accountType={selectedAccount?.account_type}
                        accountName={selectedAccount?.account_name}
                        account_id={selectedAccount?.account_id}
                        amount={selectedAccount?.plan?.reset_fee}
                        planId={selectedAccount?.plan?.plan_id}
                        formType="reset"
                        cardList={cards}
                        onSendProfileId={handleProfileId}
                        onResetSuccess={handlePayoutPopup}
                      />
                    ) : (
                      <OldWorthyPaymentSavedCard
                        isChecked={isChecked}
                        accountType={firstAccountInfo?.account_type}
                        accountName={firstAccountInfo?.account_name}
                        account_id={firstAccountInfo?.account_id}
                        amount={firstAccountInfo?.plan?.reset_fee}
                        planId={selectedAccount?.plan?.plan_id}
                        formType="reset"
                        cardList={cards}
                        onSendProfileId={handleProfileId}
                        onResetSuccess={handlePayoutPopup}
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {accountInfo?.is_practice_account && (
              <button className="btn btn-primary w-100 text-center mt-5 position-relative" onClick={() => handleReset(accountInfo)}>
                Reset Practice Account For Free {isLoading && <div className="btn-loading"></div>}
              </button>
            )}
          </div>
        </div>
      )}
      {/* end of payout popup */}

      <div
        className={`${
          selectedAccount?.assigned_funded_account || firstAccountInfo?.assigned_funded_account
            ? "account-top-funded-container"
            : "account-top-container"
        } d-flex flex-column position-relative`}
      >
        <div className="title mb-4">Trading Accounts</div>
        <div className="acc-dropdown-box" onClick={() => handleDropDown(true)}>
          <div className="">
            <div className="selected-dropdown-list-data">
              {/* For Practice */}
              {/* {console.log('accountInfo.status ', accountInfo.status)} */}
              {/* Account Status */}
              {accountInfo && accountInfo?.is_practice_account && (
                <span>
                  {accountInfo && (accountInfo?.status === "Trading" || accountInfo?.status === "Passed") ? (
                    <span className="active"> </span>
                  ) : (
                    <span className="inactive"> </span>
                  )}
                </span>
              )}
              {/* Account Name */}
              <span>{accountInfo && accountInfo?.is_practice_account && accountInfo?.account_name}</span>
              {/* Account tag */}
              {accountInfo && accountInfo?.is_practice_account == true && <div className="dropdown-status mx-3">Practice</div>}
              {/* End For Practice */}
              {/* For Trading */}
              {selectedAccount.length === 0 && (
                <span>
                  {accountInfo.length > 0 && (
                    <span>
                      <div className="dropdown-type">
                        {!accountInfo?.is_practice_account &&
                          (accountInfo[0]?.account_name?.includes("FUNDED")
                            ? accountInfo[0]?.account_type.split(" ")[0] + " Funded Account"
                            : accountInfo[0]?.account_type)}
                      </div>
                    </span>
                  )}
                </span>
              )}
              {accountInfo && !accountInfo?.is_practice_account && (
                <span>
                  {selectedAccount?.length !== 0 && (
                    <span>
                      <div className="dropdown-type">
                        {selectedAccount?.account_name.includes("FUNDED")
                          ? selectedAccount?.account_type.split(" ")[0] + " Funded Account"
                          : selectedAccount?.account_type}
                        {selectedAccount?.plan?.plan_id && !selectedOrFirstAccount?.plan?.plan_id_from && (
                          <span
                            style={{
                              textTransform:
                                selectedAccount?.plan?.plan_id === "s2f" || selectedAccount?.plan?.plan_id === "e2l" ? "uppercase" : "capitalize",
                              letterSpacing: selectedAccount?.plan?.plan_id === "s2f" || selectedAccount?.plan?.plan_id === "e2l" ? "1px" : "0",
                            }}
                          >
                            {" "}
                            ({selectedAccount?.plan?.plan_id})
                          </span>
                        )}
                      </div>
                    </span>
                  )}
                </span>
              )}
              {/* Account Status */}
              {selectedAccount.length === 0 && (
                <span>
                  {accountInfo.length > 0 && !accountInfo?.is_practice_account && (
                    <span>
                      {accountInfo && (accountInfo[0]?.status === "Trading" || accountInfo[0]?.status === "Passed") ? (
                        <span className="active"> </span>
                      ) : (
                        <span className="inactive"> </span>
                      )}
                    </span>
                  )}
                </span>
              )}
              {accountInfo && !accountInfo?.is_practice_account && (
                <span>
                  {selectedAccount.length !== 0 && (
                    <span>
                      {selectedAccount?.status === "Trading" || selectedAccount?.status === "Passed" ? (
                        <span className="active"> </span>
                      ) : (
                        <span className="inactive"> </span>
                      )}
                    </span>
                  )}
                </span>
              )}
              {/* Main Account Name */}
              {selectedAccount.length === 0 && (
                <span>{accountInfo.length > 0 && <span>{!accountInfo?.is_practice_account && accountInfo[0]?.account_name}</span>}</span>
              )}
              {accountInfo && !accountInfo?.is_practice_account && (
                <span>{selectedAccount.length !== 0 && <span>{selectedAccount?.account_name}</span>}</span>
              )}
              {selectedAccount.length === 0 && (
                <span>{!accountInfo?.is_practice_account && <div className="dropdown-status mx-3">{accountInfo[0]?.status}</div>}</span>
              )}
              {!accountInfo?.is_practice_account && (
                <span>{selectedAccount.length !== 0 && <div className="dropdown-status mx-3 mt-3 mt-md-0">{selectedAccount?.status}</div>}</span>
              )}
              {/* If No Trading account existed */}
              {accountInfo.length < 1 && <div className="text-white">No Trading Account Found!</div>}
              {/* End For Trading */}
            </div>
          </div>

          {!accountInfo?.is_practice_account && (
            <span className="caret">{!caretUp ? <i className="fa-solid fa-caret-down"></i> : <i className="fa-solid fa-caret-up"></i>}</span>
          )}

          {caretUp && !accountInfo?.is_practice_account && (
            <div className="acc-dropdown-popup-list">
              {accountInfo.length > 1 && (
                <div style={{ color: "white", display: "flex" }}>
                  <span
                    className={dropdownAccountState === "open" ? "dropdown-popup open active" : "dropdown-popup open"}
                    onClick={() => handleOpenClose("open")}
                  >
                    Open
                  </span>
                  <span
                    className={dropdownAccountState === "close" ? "dropdown-popup close active" : "dropdown-popup close"}
                    onClick={() => handleOpenClose("close")}
                  >
                    Close
                  </span>
                  <span
                    className={`dropdown-popup passed ${dropdownAccountState === "passed" ? "active" : ""}`}
                    onClick={() => handleOpenClose("passed")}
                  >
                    Passed
                  </span>
                </div>
              )}
              {/* {console.log('dropdownAccountInfo', dropdownAccountInfo)} */}
              {!isOneAccountOnly && (
                <div>
                  {dropdownAccountInfo.length > 0 ? (
                    dropdownAccountInfo.map((item) => (
                      <div key={item?.id} className={`dropdown-list-data ${selectedAccount?.account_id === item.account_id ? "active" : ""}`}>
                        <div onClick={() => handleDropdownData(item)}>
                          <div className="dropdown-type">
                            {item?.account_name.includes("FUNDED") ? `${item?.account_type.split(" ")[0]} Funded Account` : item?.account_type}{" "}
                            {item?.plan?.plan_id && !item?.plan?.plan_id_from && (
                              <span
                                style={{
                                  textTransform: item?.plan?.plan_id === "s2f" || item?.plan?.plan_id === "e2l" ? "uppercase" : "capitalize",
                                  letterSpacing: selectedAccount?.plan?.plan_id === "s2f" || selectedAccount?.plan?.plan_id === "e2l" ? "1px" : "0",
                                }}
                              >
                                ({item?.plan?.plan_id})
                              </span>
                            )}
                          </div>
                          <div className="account-name-status">
                            <span className={item?.status === "Trading" || item?.status === "Passed" ? "active" : "inactive"}></span>
                            {item?.account_name}
                          </div>
                        </div>

                        {/* <div
                          className={`dropdown-status ${item?.status === "Closed" ? "close-status" : ""
                            }`}
                        >
                          {item?.status}
                        </div> */}

                        {(item?.status === "Closed" || item?.status === "Passed") && (
                          <div className="close-btn-list" onClick={() => handleDeleteAccountPopup(item?.account_name, "")}>
                            <i className="fa-solid fa-xmark"></i>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="no-account-message">No Accounts Found!</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="d-flex justify-content-center">
          <div>
            <Link target="_blank" href="https://trader.tradovate.com/welcome">
              <button className="btn btn-outline-dark mt-3" style={{ marginRight: "4px" }}>
                <i className="fa-solid fa-rocket"></i> Launch Tradovate
              </button>
            </Link>
          </div>
          {selectedOrFirstAccount?.plan?.plan_id !== "e2l" && (
            <div>
              {selectedOrFirstAccount?.plan?.plan_id !== "s2f" && (
                <div>
                  {selectedOrFirstAccount?.status !== "Passed" && (
                    <>
                      {!isResetAllowed && (
                        <>
                          {/* Show tooltip only if account_name contains 'FUNDED' */}
                          {selectedOrFirstAccount?.account_name?.includes("FUNDED") ? (
                            <span
                              className="d-inline-block tooltip-reset mt-3"
                              tabIndex="0"
                              data-bs-toggle="tooltip"
                              data-bs-placement="top"
                              data-bs-custom-class="custom-tooltip"
                              title={
                                resetCount === 0
                                  ? "No more reset available"
                                  : resetCount === 1
                                  ? "1 Reset available"
                                  : `${resetCount} Resets available`
                              }
                            >
                              {!expressAccount && (
                                <button onClick={handlePayoutPopup} type="button" className="reset-btn" disabled={resetCount === 0 ? true : false}>
                                  <i className="fa-solid fa-clock-rotate-left"></i> Reset Account
                                </button>
                              )}
                            </span>
                          ) : (
                            !expressAccount && (
                              <button onClick={handlePayoutPopup} type="button" className="reset-btn mt-3" disabled={resetCount === 0 ? true : false}>
                                <i className="fa-solid fa-clock-rotate-left"></i> Reset Account
                              </button>
                            )
                          )}
                        </>
                      )}
                    </>
                  )}

                  {isResetAllowed && (
                    <span className="d-inline-block tooltip-reset mt-3">
                      {!expressAccount && (
                        <button
                          onClick={handlePayoutPopup}
                          type="button"
                          className="btn btn-outline-dark  position-relative mx-auto"
                          // title={resetCount === 0 ? "No more reset available" : resetCount === 1 ? "1 Reset available" : `${resetCount} Resets available`}
                        >
                          <i className="fa-solid fa-clock-rotate-left"></i> Reset Accounts
                        </button>
                      )}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        {/* <div className="trading-practice-container">
          {isTradingAccount && (
            <div className="mx-md-3 switch-account-container trading-active position-relative" style={{ position: "relative", width: "240px" }}>
              <div className="btn mt-3 switch-account switch-account-trading">
                <i className="fa-solid fa-chart-line"></i> Trading Account
              </div>
              <div className="btn mt-3 switch-account switch-account-practice" onClick={handleTradingAccountPractice}>
                <i className="fa-solid fa-bullseye"></i> Practice
              </div>
            </div>
          )}
          {!isTradingAccount && (
            <div className="mx-md-3 switch-account-container practice-active" style={{ position: "relative", width: "240px" }}>
              <div className="btn mt-3 switch-account switch-account-trading" onClick={handleTradingAccountTrading}>
                <i className="fa-solid fa-chart-line"></i> Trading Account
              </div>
              <div className="btn mt-3 switch-account switch-account-practice">
                <i className="fa-solid fa-bullseye"></i> Practice
              </div>
            </div>
          )}
        </div> */}

        <div className="container-fluid mt-3">
          <div className="row">
            <div className="col-12">
              <div className="d-flex justify-content-center">
                <div className="text-white text-center w-100 px-3 py-2 d-flex justify-content-center align-items-center gap-2 flex-wrap">
                  <i className="fa-solid fa-bell"></i>
                  <span>For other platforms, please visit the Credentials section.</span>
                </div>
              </div>
              <div className="text-white " style={{ textAlign: "center", marginLeft: "-20px", marginTop: "10px" }}>
                <i className="fa-solid fa-bell" style={{ color: "white" }}></i> Dashboard updates by EOD, including drawdown.
                <br /> Monitor in real-time on Tradovate.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Accounts;
