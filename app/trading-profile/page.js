"use client";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TradingExperience from "../Components/Form/TradingProfile/TradingExperience";
import TradingHours from "../Components/Form/TradingProfile/TradingHours";
import ChartTimeframe from "../Components/Form/TradingProfile/ChartTimeframe";
import TradingIndicators from "../Components/Form/TradingProfile/TradingIndicators";
import Sidebar from "../Components/Sidebar/Sidebar";
import "./style.css";
import { getAccessToken, logOut } from "@/utils/auth";
import { useToast } from "../Components/Toast/ToastProvider";

function Profile() {
  const router = useRouter();
  const toast = useToast()

  const [tradingExperience, setTradingExperience] = useState("");
  const [tradingHours, setTradingHours] = useState("");
  const [chartTimeframe, setChartTimeframe] = useState("");
  const [tradingIndicators, setTradingIndicators] = useState([]);
  const [motto, setMotto] = useState("");
  const [background, setBackground] = useState("");
  const [style, setStyle] = useState("");
  const [shortGoals, setShortGoals] = useState("");
  const [longGoals, setLongGoals] = useState("");
  const [strength, setStrength] = useState("");
  const [weakness, setWeakness] = useState("");
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(true);

  const handleTradingExperience = (experience) => {
    setTradingExperience(experience);
  };

  const handleTradingHours = (hours) => {
    setTradingHours(hours);
  };

  const handleChartTimeframe = (timeframe) => {
    setChartTimeframe(timeframe);
  };

  const handleTradingIndicators = (indicators) => {
    setTradingIndicators(indicators);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await axios
        .post(
          `${process.env.LOCAL_BASE_URI}/accounts/trading-profile/`,
          {
            trading_experience: tradingExperience,
            trading_hours: tradingHours,
            preferred_chart_timeframe: chartTimeframe,
            trading_indicators: tradingIndicators,
            trading_motto: motto,
            trading_background: background,
            trading_style: style,
            short_term_goals: shortGoals,
            long_term_goals: longGoals,
            trading_strengths: strength,
            trading_weakness: weakness,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          toast.success("Your Trading Profile Updated");
        })
        .catch((error) => {
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          console.log(error);
        });
    } catch (error) {
      console.log(error);
    }
  };

  const handleMobileValue = () => {
    setIsMobile(!isMobile);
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
    checkMobile();
  }, []);

  return (
    <div className="trading-profile-container container-fluid mt-3">
      <div className="row">
        <div className="col-md-2 col-sm-12 dash-left">
          <div className="burger-menu" onClick={handleMobileValue}>
            <i className="fa-solid fa-bars"></i> Menu
          </div>
          {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} />}
        </div>
        <div className="col-md-8 col-sm-12 offset-md-2 offset-sm-0 mt-3 dash-right trading-profile-form">
          <div className="row">
            <h2 className="mb-3">Update Your Trading Profile</h2>
            <div className="col-md-8 col-lg-8">
              <TradingExperience onChange={handleTradingExperience} />
              <div className="mt-4"></div>
              <TradingHours onChange={handleTradingHours} />
              <div className="mt-4"></div>
              <ChartTimeframe onChange={handleChartTimeframe} />
              <div className="mt-4"></div>
              <TradingIndicators onChange={handleTradingIndicators} />
              <div className="form-outline col mb-2 mt-4">
                <label style={{ color: "white" }}>My Trading Motto (keep it short: 140 characters left)</label>
                <textarea id="motto_field" className="form-control" value={motto} rows={1} onChange={(e) => setMotto(e.target.value)} />
              </div>

              <div className="form-outline col mb-2 mt-3">
                <label style={{ color: "white" }}>Trading Background</label>
                <textarea
                  id="background_field"
                  className="form-control"
                  value={background}
                  rows={1}
                  onChange={(e) => setBackground(e.target.value)}
                />
              </div>

              <div className="form-outline col mb-2 mt-3">
                <label style={{ color: "white" }}>Trading Style</label>
                <textarea id="style_field" className="form-control" value={style} rows={1} onChange={(e) => setStyle(e.target.value)} />
              </div>

              <div className="form-outline col mb-2 mt-3">
                <label style={{ color: "white" }}>Short Term Goals</label>
                <textarea
                  id="shortGoals_field"
                  className="form-control"
                  value={shortGoals}
                  rows={1}
                  onChange={(e) => setShortGoals(e.target.value)}
                />
              </div>

              <div className="form-outline col mb-2 mt-3">
                <label style={{ color: "white" }}>Long Term Goals</label>
                <textarea id="longGoals_field" className="form-control" value={longGoals} rows={1} onChange={(e) => setLongGoals(e.target.value)} />
              </div>

              <div className="form-outline col mb-2 mt-3">
                <label style={{ color: "white" }}>Trading Strengths</label>
                <textarea id="strength_field" className="form-control" value={strength} rows={1} onChange={(e) => setStrength(e.target.value)} />
              </div>

              <div className="form-outline col mb-2 mt-3">
                <label style={{ color: "white" }}>Trading Weakness</label>
                <textarea id="weakness_field" className="form-control" value={weakness} rows={1} onChange={(e) => setWeakness(e.target.value)} />
              </div>

              <button onClick={submitHandler} className="btn btn-primary btn-block mt-4 w-100">
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
