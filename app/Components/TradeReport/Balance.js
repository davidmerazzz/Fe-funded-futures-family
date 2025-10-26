"use client";

import React, { useEffect, useState } from "react";
import ProgressBar from "../ProgressBar/ProgressBar";
import axios from "axios";
import { getAccessToken, logOut } from "@/utils/auth";
import { useUserStore } from "@/app/stores/userStore";
import { useRouter } from "next/navigation";
import { useToast } from "../Toast/ToastProvider";

// const Balance = ({ isPractice, balanceData, accountName, accountType, profitDetails, accountTypeValue }) => {
const Balance = ({ balanceData = {}, accountName = "", accountTypeValue, accountInfo = [] }) => {
  const router = useRouter();
  const toast = useToast();

  const [maxLossLimit, setMaxLossLimit] = useState();
  const [currentAccount, setCurrentAccount] = useState("");
  const [profitData, setProfitData] = useState({});
  const [isExpress, setIsExpress] = useState(false);
  const [currentAccountNotificationStatus, setCurrentAccountNotificationStatus] = useState(true);
  const globalAccountInfo = useUserStore((state) => state.globalAccountInfo);
  // console.log('Balance.js globalAccountInfo 20', globalAccountInfo)

  const checkAccountType = (accountName) => {
    const containsSubstring = accountName.includes("FFFUNDED");
    if (containsSubstring) {
      setIsExpress(true);
    } else {
      setIsExpress(false);
    }
  };

  const getData = async (accountData) => {
    await axios
      .post(
        `${process.env.LOCAL_BASE_URI}/tradovate/account/objectives/`,
        {
          account_name: accountData,
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      )
      .then((response) => {
        // console.log('balance js success', response.data.details);
        setProfitData(response.data.details);
        setMaxLossLimit(response.data.details.max_loss_limit);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
        toast.error(error.response.data.error);
      });
  };

  useEffect(() => {
    const selectedAccount = !accountInfo.account_name && accountInfo.filter((account) => account?.account_name === accountName);
    setCurrentAccount(selectedAccount[0]?.plan?.plan_id);
    const hasRuleBreak =
      !accountInfo.account_name &&
      selectedAccount.some((account) => account?.notifications.some((notification) => notification?.notification_type === "Rule Break"));

    setCurrentAccountNotificationStatus(!hasRuleBreak);

    // console.log(hasRuleBreak);
  }, [accountName, accountInfo]);

  useEffect(() => {
    if (accountName) {
      checkAccountType(accountName);
      getData(accountName);
    }
  }, [accountName]);

  return (
    <div className="container account-balance-container">
      <div className="row gx-5">
        <div className="col-md-1"></div>
        <div className="col-md-5 text-center account-balance-box">
          <div className="title mb-3">Account Balance</div>
          <div className="d-flex justify-content-center account-balace-row">
            <div className="justify-content-center table-row">
              <div className="key">High</div>
              <div className="value">{balanceData?.high} USD</div>
            </div>
            <div className="justify-content-center table-row">
              <div className="key">Current</div>
              <div className="value">{balanceData?.current} USD</div>
            </div>
            <div className="justify-content-center table-row">
              <div className="key">Low</div>
              <div className="value">{balanceData?.low} USD</div>
            </div>
          </div>
          <div className="d-flex justify-content-center account-balace-row">
            <div className="justify-content-center table-row">
              <div className="key">Weekly Net P&L</div>
              <div className="value">{balanceData?.weekly_net_pnl ? balanceData?.weekly_net_pnl + " USD" : "-"}</div>
            </div>
            <div className="justify-content-center table-row">
              <div className="key">Best Day % of Total Profit</div>
              <div className="value">{balanceData?.best_day_of_total_profit ? balanceData?.best_day_of_total_profit : "-"} </div>
            </div>
            <div className="justify-content-center table-row">
              <div className="key">Best Day</div>
              <div className="value">{balanceData?.best_day ? balanceData?.best_day + " USD" : "-"}</div>
            </div>
          </div>
          <div className="d-flex justify-content-center account-balace-row">
            <div className="justify-content-center table-row">
              <div className="key">Worst Day</div>
              <div className="value">{balanceData?.worst_day ? balanceData?.worst_day + " USD" : "-"}</div>
            </div>
            <div className="justify-content-center table-row">
              <div className="key">Avg. Winning Day</div>
              <div className="value">{balanceData?.avg_winning_day ? balanceData?.avg_winning_day + " USD" : "-"}</div>
            </div>
            <div className="justify-content-center table-row">
              <div className="key">Avg. Losing Day</div>
              <div className="value">{balanceData?.avg_losing_day ? balanceData?.avg_losing_day + " USD" : "-"}</div>
            </div>
          </div>
        </div>

        {!isExpress && (
          <div className="col-md-5 text-center account-balance-box account-balance-objective">
            <div className="title mb-3">Objectives</div>
            <div className="table-row">
              <div className="">
                <i className="fa-solid fa-check"></i> Reach and maintain the ${profitData?.profit_target}
                <a href="https://intercom.help/funded-futures-family/en/collections/10893243-rules"> Profit Target</a>
              </div>
              <br />
              {profitData && <ProgressBar value={profitData?.profit_gained} max={profitData?.profit_target} />}
              <br />
              <div>Min Trading Days to Pass: {globalAccountInfo?.pass_rule_days}</div>
              {/* <div className=''><i className="fa-solid fa-check"></i> Best day cannot be greater than 30% of your total profits <a href="#">(Consistency Target)</a></div> */}
            </div>

            <div className="my-3">
              <div className="title mb-3">Rule</div>
              <div className="table-row">
                <div className="">
                  {currentAccountNotificationStatus ? (
                    <i className="fa-solid fa-check" style={{ color: "white" }}></i>
                  ) : (
                    <i className="fa-solid fa-check" style={{ color: "white" }}></i>
                  )}{" "}
                  Do not let your account balace hit or go below &nbsp; <strong>${maxLossLimit && maxLossLimit}</strong>
                  <a href="https://intercom.help/funded-futures-family/en/articles/10114602-rules-trailing-max-drawdowns"> (Maximum Loss Limit)</a>
                </div>
                {/* <div style={{ textAlign: "center", marginLeft: "-20px", marginTop: "10px" }}>
                  <i className="fa-solid fa-bell" style={{ color: "white" }}></i> Dashboard updates by EOD, including drawdown.
                  <br /> Monitor in real-time on Tradovate.
                </div> */}
              </div>
            </div>
          </div>
        )}

        {isExpress && (
          <div className="col-md-5 text-center account-balance-box account-balance-objective">
            <div className="title mb-3">Objectives Express Account</div>
            <div className="table-row">
              <div className="">
                <i className="fa-solid fa-check"></i> Minimum {profitData.required_winning_days} trading days of profit $200 or above
              </div>
              <br />
              {profitData && <ProgressBar winningDays={profitData.winning_days} endDays={profitData.required_winning_days} />}
              <br />
              <div className="">
                <i className="fa-solid fa-check"></i> Best day can not be greater than {currentAccount === "s2f" ? "25%" : "40%"} of total profits
                &nbsp;
                <a target="_blank" href="https://intercom.help/funded-futures-family/en/articles/10114840-rules-consistency-rule-on-funded-accounts ">
                  (Consistency Rule)
                </a>
                <div className="mt-2">
                  <i className="fa-solid fa-check" style={{ color: "white" }}></i> Follow{" "}
                  <a href="https://intercom.help/funded-futures-family/en/articles/10114906-scaling-plan-guidelines ">scaling plan</a> or account will
                  be breached
                </div>
              </div>
            </div>

            <div className="my-3">
              <div className="title mb-3">Rules</div>
              <div className="table-row">
                <div className="" style={{ padding: "12px" }}>
                  <i className="fa-solid fa-check" style={{ color: "white" }}></i> Do not let your account balace hit or go below &nbsp;{" "}
                  <strong>${maxLossLimit && maxLossLimit}</strong>
                  <a href="https://intercom.help/funded-futures-family/en/articles/10114602-rules-trailing-max-drawdowns "> (Maximum Loss Limit)</a>
                </div>
                {/* <div style={{ textAlign: "center", marginLeft: "-20px" }}>
                  <i className="fa-solid fa-bell" style={{ color: "white" }}></i> Dashboard updates by EOD, including drawdown.
                  <br /> Monitor in real-time on Tradovate.
                </div> */}
              </div>
            </div>
          </div>
        )}

        <div className="col-md-1"></div>
      </div>
    </div>
  );
};

export default Balance;
