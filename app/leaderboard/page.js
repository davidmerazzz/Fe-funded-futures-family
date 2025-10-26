"use client";

import React, { useEffect } from "react";
import Sidebar from "@/app/Components/Sidebar/Sidebar";
import { useState } from "react";
import Image from "next/image";
import axios from "axios";
import styles from "./leaderboard.module.css";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";

const Leaderboard = () => {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const [data, setData] = useState([]);

  const getLeaderboardData = async () => {
    axios
      .get(`${process.env.LOCAL_BASE_URI}/core/leaderboard/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setData(response?.data?.details?.leaderboard);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  const handleMobileValue = () => {
    setIsMobile(!isMobile);
  };

  const defaultSidebarCollapse = () => {
    setIsCollapsed(JSON.parse(localStorage.getItem("sidebarCollapsed")));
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
    }
  };
  useEffect(() => {
    getLeaderboardData();
    checkMobile();
  }, []);

  return (
    <div className={`container ${styles.leadershipContainer}`}>
      <div className="row">
        {/* <div className="col-md-2 col-sm-12 dash-left"> */}
        <div className={`${isCollapsed ? "col-md-1" : "col-md-3"} column col-sm-12 dash-left`}>
          <div className="burger-menu" onClick={handleMobileValue}>
            <i className="fa-solid fa-bars"></i> Menu
          </div>
          {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} onToggleSidebarCollapseValue={handleIsCollapse} />}
        </div>
        {/* <div className="col-md-10 col-sm-12 dash-right"> */}
        <div className={`${isCollapsed ? "col-md-11" : "col-md-9"} column col-sm-12 dash-right`}>
          <div className="row">
            <div className="content">
              <div className={`leadership-title ${styles.leadershipBox}`}>
                <h3 className="text-center">
                  <i className="fa-solid fa-trophy"></i> LEADERBOARD <i className="fa-solid fa-trophy"></i>
                </h3>
                <div className={`${styles.rowBox} d-flex`} style={{ background: "#393E46" }}>
                  <div className={`row-box-num ${styles.col} ${styles.col1}`}># No.</div>
                  <div className={`row-box-num ${styles.col} ${styles.col2}`}>Avatar</div>
                  <div className={`row-box-user ${styles.col} ${styles.col3}`}>Trader Name</div>
                  <div className={`row-box-payout ${styles.col} ${styles.col4}`}>Payout</div>
                </div>

                {/* actual data */}
                {data.map((trader) => (
                  <div key={trader?.position} className={`${styles.rowBox} d-flex relative`}>
                    <div className={`row-box-num ${styles.col} ${styles.col1}`}>
                      {trader?.position === 1 || trader?.position === 2 || trader?.position === 3 ? (
                        <i
                          className={`fa-solid fa-medal ${
                            trader?.position === 1 ? "gold" : trader?.position === 2 ? "silver" : trader?.position === 3 ? "bronze" : ""
                          }`}
                        ></i>
                      ) : (
                        "#"
                      )}
                      <span> {trader?.position}</span>
                    </div>
                    <div className={`row-box-user ${styles.col} ${styles.col2}`}>
                      {trader.image_url == null ? (
                        <img width={30} height={30} src={"/assets/img/avatar.png"} alt="avatar" style={{ color: "white", marginRight: "2px" }} />
                      ) : (
                        <img
                          width={30}
                          height={30}
                          src={`${process.env.LOCAL_BASE_URI}/media/images/Cover.jpg`}
                          alt="avatar"
                          style={{ color: "white", marginRight: "2px", borderRadius: "50%" }}
                        />
                      )}
                    </div>
                    <div className={`row-box-user ${styles.col} ${styles.col3}`}>{trader?.trader_name}</div>
                    <div className={`row-box-payout ${styles.col} ${styles.col4}`}>${trader?.total_payout}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>{" "}
          {/* end leadership */}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
