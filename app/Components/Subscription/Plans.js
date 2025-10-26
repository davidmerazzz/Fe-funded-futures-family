import axios from "axios";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";
import Link from "next/link";

import "./style.css";
import Tooltip from "../Tooltip/Tooltip";
import { useUserStore } from "@/app/stores/userStore";

const Plans = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [plans, setPlans] = useState([]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const pathname = usePathname();
  const router = useRouter();
  const setPlanId = useUserStore((state) => state.setPlanId);

  const handleTabClick = (index) => {
    setActiveTab(index);
  };

  const getPlans = async () => {
    await axios.get(`${process.env.LOCAL_BASE_URI}/subscription/product-plans/`).then((response) => {
      setPlans(response.data.data);
    });
  };

  useEffect(() => {
    getPlans();
  }, []);

  const handleData = (plan_id, plan) => {
    console.log("plan_id, ", plan_id);
    console.log("plan, ", plan);
    // console.log([{plan_id:plan_id}, plan]);
    console.log([plan_id, plan]);
    setPlanId([plan_id, plan]);
    router.push(`/payment/pricing/${plan_id}`);
  };

  return (
    <div className="container plan-container mt-3">
      <div className="d-flex justify-content-center py-4 container-wrapper">
        <ul className="nav custom-tab-pill flex-column flex-md-row">
          {plans.map((tab, index) => (
            <>
              {tab.display && (
                <li className="nav-item custom-nav-item mb-2 mb-md-0" key={index}>
                  <button
                    className={`nav-link d-flex align-items-center justify-content-center w-100 ${activeTabIndex === index ? "active" : ""}`}
                    onClick={() => setActiveTabIndex(index)}
                    style={{ whiteSpace: "nowrap", minWidth: "fit-content" }}
                  >
                    {tab.tab === "Evaluation to Live" ? "E2L Plan" : tab.tab}
                  </button>
                </li>
              )}
            </>
          ))}
        </ul>
      </div>

      <div className="tab-content mt-5" id="planTabsContent">
        {plans.map((tab, tabIndex) => (
          <div
            key={tabIndex}
            className={`tab-pane fade ${activeTabIndex === tabIndex ? "show active" : ""}`}
            id={`content-${tabIndex}`}
            role="tabpanel"
            aria-labelledby={`tab-${tabIndex}`}
          >
            <div className="row justify-content-center">
              {tab.plans.map((plan, index) => (
                <div
                  key={index}
                  className={`${tab.tab === "Evaluation to Live" || tab.id === "e2l" ? "col-lg-6 col-md-8" : "col-md-4"} col-12 mb-4 mb-md-0`}
                >
                  <div className={`pricing-box px-3 ${index === 1 ? "popular" : ""}`} style={{ position: "relative" }}>
                    {index === 1 && <div className="popular-badge">Most Popular</div>}

                    <h4 className="text-center option-amount mt-2" style={{ fontSize: "32px" }}>
                      <strong>{plan.account_size.replace("Account", "").trim()}</strong>
                      <br />
                      <div className="text-center" style={{ fontWeight: "bold", textTransform: "uppercase", color: "white" }}>
                        Buying Power
                      </div>
                    </h4>

                    <div className="col-md-12">
                      <h5 style={{ marginBottom: "15px", textAlign: "center" }}>
                        <span className="text-center" style={{ fontSize: "28px", fontWeight: "bold" }}>
                          ${plan.amount}
                        </span>
                        <br />
                        {tab.id !== "s2f" && <div className="text-center">Per month</div>}
                      </h5>

                      {["/dashboard", "/profile", "/reset-password", "/trading-profile", "/dashboard/billings", "/dashboard/payout"].includes(
                        window.location.pathname
                      ) ? (
                        <button className="w-100 start-now-btn" onClick={() => handleData(tab.id, plan)}>
                          Start Now <i className="fa-solid fa-sack-dollar"></i>
                        </button>
                      ) : (
                        <Link href={`/register`}>
                          <button className="w-100 mt-2 start-now-btn">
                            Start Now <i className="fa-solid fa-sack-dollar"></i>
                          </button>
                        </Link>
                      )}

                      {/* Metadata */}
                      {Object.entries(plan.metadata || {}).map(([key, value], i) => (
                        <div
                          key={i}
                          className="pricing-content"
                          style={{
                            borderBottom: i === Object.entries(plan.metadata).length - 1 ? 0 : undefined,
                          }}
                        >
                          <span style={{ textTransform: "capitalize", whiteSpace: "nowrap" }}>{key.replace(/_/g, " ")}:</span>
                          <span className="option-amount-md text-end">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Plans;
