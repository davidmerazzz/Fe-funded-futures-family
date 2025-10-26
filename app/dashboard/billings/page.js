"use client";

import Sidebar from "@/app/Components/Sidebar/Sidebar";
import axios from "axios";
import React, { useEffect } from "react";
import { useState } from "react";
import Image from "next/image";
import PaymentHistory from "./PaymentHistory";
import TradingCombine from "./TradingCombine";
import WorthyPayment from "@/app/Components/Payment/WorthyPayment";
import "./style.css";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";
import TradingLiveData from "./TradingLiveData";
import { useUserStore } from "@/app/stores/userStore";

import OldWorthyPayment from "@/app/Components/Payment/OldWorthyPayment";
import { useToast } from "@/app/Components/Toast/ToastProvider";

function Billing() {
  const router = useRouter();
  const toast = useToast();

  const [cards, setCards] = useState([]);
  const [isCardPopup, setIsCardPopup] = useState(false);
  const [isRemoveCardPopup, setIsRemoveCardPopup] = useState(false);
  const [cardID, setCardID] = useState();
  const [isMobile, setIsMobile] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isLiveEligible = useUserStore((state) => state.isLiveEligible);

  const handleCardPopup = () => {
    setIsCardPopup(false);
    getCards();
  };

  const handleAddCard = () => {
    setIsCardPopup(!isCardPopup);
  };

  const handleAfterSaveCard = (data) => {
    setIsCardPopup(data);
    getCards();
  };

  const getCards = async () => {
    setIsLoading(true);
    axios
      .get(`${process?.env?.LOCAL_BASE_URI}/subscription/cards-list/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setIsLoading(false);
        setCards(response?.data);
      })
      .catch((error) => {
        setIsLoading(false);
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  useEffect(() => {
    getCards();
    defaultSidebarCollapse();
  }, []);

  const handleRemoveCardConfirmationPopup = (cardId = "", btnType = "") => {
    setIsRemoveCardPopup(!isRemoveCardPopup);
    if (cardId !== "") {
      setCardID(cardId);
    }
    if (btnType === "yes") {
      handleRemove(cardID);
    }
    return;
  };

  const handleRemove = async (cardId) => {
    try {
      await axios
        .post(
          `${process?.env?.LOCAL_BASE_URI}/subscription/remove-card/`,
          {
            customer_vault_id: cardId,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          toast.success("Card have been removed!");
          getCards();
        })
        .catch((error) => {
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          console.log(error);
        });
    } catch (error) {
      if (error?.response?.status === 401) {
        logOut();
        router.push("/login");
      }
      console.log(error);
    }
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

  const formatCardExpiry = (cardExpiry) => {
    // Extract the first two characters as the month
    const month = cardExpiry.substring(0, 2);

    // Extract the last two characters as the year
    const year = cardExpiry.substring(2);

    // Return the formatted string
    return `${month}/${year}`;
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
    <>
      <div className="billing-container container-fluid mt-3">
        <div className="row">
          {/* <div className="col-md-2 col-sm-12 dash-left"> */}
          <div className={`${isCollapsed ? "col-md-1" : "col-md-2"} column col-sm-12 dash-left`}>
            <div className="burger-menu" onClick={handleMobileValue}>
              <i className="fa-solid fa-bars"></i> Menu
            </div>
            {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} onToggleSidebarCollapseValue={handleIsCollapse} />}
          </div>
          {/* <div className="col-md-10 col-sm-12 dash-right"> */}
          <div className={`${isCollapsed ? "col-md-11" : "col-md-10"} column col-sm-12 dash-right`}>
            <div className="row">
              <div className="content">
                <div className="billing-title">
                  <h3>Billings</h3>
                </div>

                {isRemoveCardPopup && (
                  <div className="removePopupContainer">
                    <div className="confirmation-container">
                      <div style={{ textAlign: "center" }} className="mt-2 mb-4">
                        Are you sure want to remove card ?
                      </div>
                      <div className="button-container d-flex">
                        <button className="btn btn-primary" onClick={(e) => handleRemoveCardConfirmationPopup("", "yes")} style={{ width: "100px" }}>
                          Yes
                        </button>
                        <button className="btn btn-primary" onClick={(e) => handleRemoveCardConfirmationPopup("", "no")} style={{ width: "100px" }}>
                          No
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {isCardPopup && (
                  <div className="checkoutFormBox billing-checkout-card-form" style={{ position: "relative", width: "50%", marginLeft: "45px" }}>
                    <div onClick={handleAddCard} className="stripe-form-close">
                      <i className="fa-solid fa-xmark"></i>
                    </div>

                    <OldWorthyPayment formType="saveCard" onCardSvaed={handleAfterSaveCard} />
                  </div>
                )}

                <div className="mt-3 g-5 d-flex billing-container">

                  {!isLoading && (
                    <div className="card-container row">
                      {!isCardPopup && (
                        <div onClick={handleAddCard} style={{ maxWidth: "290px", cursor: "pointer" }} className="add-card-container">
                          <div className="card" style={{ height: "140px", maxWidth: "290px" }}>
                            <div
                              className="card-body card-body-add"
                              style={{ textAlign: "center", display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}
                            >
                              <i className="fa-solid fa-plus" style={{ fontSize: "24px", verticalAlign: "middle" }}></i>
                              <span style={{ marginLeft: "5px", fontWeight: "800" }}>Add Card</span>
                            </div>
                          </div>
                        </div>
                      )}
                      {/* {isCardPopup && <CardForm handleCardPopup={handleCardPopup} />} */}
                      {cards.map((card, index) => (
                        <div key={index} className="card-box-container col-md-4 mb-4">
                          <div className="card">
                            <Image
                              width={0}
                              height={0}
                              className="card-bg"
                              sizes="100vw"
                              style={{ width: "100%", height: "100%" }}
                              src="/assets/img/credit_card_bg.jpeg"
                              alt="credit_card"
                            />
                            <Image width={100} height={50} className="card-chip" sizes="100vw" src="/assets/img/chip.png" alt="card-chip" />
                            <div className="remove-card" onClick={(e) => handleRemoveCardConfirmationPopup(card.customer_vault_id, "")}>
                              <i className="fa-solid fa-trash"></i>
                            </div>
                            <div className="card-body">
                              <div className="card-img">
                                {card?.card?.card_type === "visa" ? (
                                  <Image width={100} height={50} src="/assets/img/visa-card.png" alt="visa" />
                                ) : card?.card?.card_type === "mastercard" ? (
                                  <Image width={100} height={50} src="/assets/img/master-card.png" alt="mastercard" />
                                ) : card?.card?.card_type === "discover" ? (
                                  <Image width={100} height={50} src="/assets/img/discover-card.png" alt="discover" />
                                ) : (
                                  <Image width={100} height={50} src="/assets/img/jcb-card.png" alt="jcb" />
                                )}
                              </div>
                              <div className="card-num">{card?.card?.card_number}</div>
                              <div className="card-exp">Exp. {formatCardExpiry(card?.card?.card_expiry)}</div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* end add cart */}
                    </div>
                  )}
                </div>
              </div>
            </div>{" "}
            {/* end billings */}
            <div className="row">
              <TradingCombine />
            </div>{" "}
            {/* end Trading Combine*/}
            {console.log(isLiveEligible, "isLiveEligible")}
            {isLiveEligible && (
              <div className="row">
                <TradingLiveData />
              </div>
            )}
            {/* end Trading Live Data*/}
            <div className="row">
              <PaymentHistory />
            </div>{" "}
            {/* end Payment History */}
          </div>
        </div>
      </div>
    </>
  );
}

const tableHeaderStyle = {
  border: "1px solid #ddd",
  padding: "15px",
  textAlign: "left",
  backgroundColor: "#f5f5f5",
};

const tableCellStyle = {
  border: "1px solid #ddd",
  padding: "8px",
};

export default Billing;
