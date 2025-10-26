import React, { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import { useRouter } from "next/navigation";
import { getAccessToken, logOut } from "@/utils/auth";
import { useUserStore } from "@/app/stores/userStore";
import { showNewAccountToast } from "@/app/Components/Toast/NewAccount";
import { useToast } from "../Toast/ToastProvider";

function WorthyPaymentSavedCard({
  accountType,
  planId,
  priceId,
  accountName,
  cardList,
  formType,
  account_id = "",
  amount = "",
  isChecked = false,
  onDiscountedAmount,
  onResetSuccess,
  takeConfirmation = false,
  handleLoader,
}) {
  const toast = useToast();

  const [selectedCard, setSelectedCard] = useState();
  const [couponName, setCouponName] = useState();
  const [popupCaretUp, setPopupCaretUp] = useState(false);
  const [isShowAddNew, setIsShowAddNew] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newPrice, setNewPrice] = useState(null);
  const setWorthyPaymentFailed = useUserStore((state) => state.setWorthyPaymentFailed);
  const router = useRouter();
  const setCoupon = useUserStore((state) => state.setCoupon);
  const setCouponAmountAfterApply = useUserStore((state) => state.setCouponAmountAfterApply);
  const setAddFundedPopup = useUserStore((state) => state.setAddFundedPopup);
  const setRefreshAccounts = useUserStore((state) => state.setRefreshAccounts);

  // console.log("WorthyPaymentSavedCard cardList", cardList, formType, account_id, amount);

  useEffect(() => {
    let timeout;
    if (isLoading) {
      timeout = setTimeout(() => {
        setIsLoading(false); // Automatically stop the loader after 5 minutes
      }, 3 * 60 * 1000);
    }

    return () => {
      if (timeout) clearTimeout(timeout); // Cleanup timeout on component unmount or isLoader change
    };
  }, [isLoading]);

  // useEffect(() => {
  //   if (formType === "purchase") {
  //     onDiscountedAmount(null);
  //   }
  // }, []);

  const handlePopupDropDown = () => {
    setPopupCaretUp(!popupCaretUp);
  };

  const handlePopupDropdownData = (item) => {
    setSelectedCard(item);
  };

  const handleAddNewCard = () => {
    setIsShowAddNew(!isShowAddNew);
  };

  const verifyCoupon = async () => {
    const account_type = parseInt(accountType.replace(/\D/g, ""), 10);
    setCoupon(couponName.trim());

    let userContextValue = "";
    if (formType === "purchase") {
      userContextValue = "Subscription";
    } else if (accountName.includes("FUNDED")) {
      userContextValue = "Funded";
    } else {
      userContextValue = "Reset";
    }

    try {
      await axios
        .post(
          `${process.env.LOCAL_BASE_URI}/subscription/validate-coupon/`,
          {
            coupon_code: couponName.trim(),
            usage_context: userContextValue,
            account_type: `${account_type}K Trading Combine`,
            plan_id: planId,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          toast.success("Coupon code applied successfully!");
          const calculatePercentageValue = (response.data.discount * Number(amount)) / 100;
          const calculateDiscountedValue = Number(amount) - calculatePercentageValue;
          setNewPrice(calculateDiscountedValue.toFixed(2));
          if (formType !== "reset") {
            onDiscountedAmount(calculateDiscountedValue.toFixed(2));
          }
          setCouponAmountAfterApply(calculateDiscountedValue);
        })
        .catch((error) => {
          console.log("verify catch error block");
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          toast.error(error?.response?.data?.error);
          onDiscountedAmount(null);
          setCouponName("");
          setNewPrice(null);
          console.log(error);
        });
    } catch (error) {
      console.log(error);
    }
  };

  // extract cookie
  const getCookieValue = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
  };

  const handleData = () => {
    const affiliatlyCookieValue = getCookieValue("affiliatly_v3");

    let cookieArray;
    if (affiliatlyCookieValue) {
      cookieArray = affiliatlyCookieValue.split("&");
    }
    const account_type = parseInt(accountType.replace(/\D/g, ""), 10);

    const data = {
      account_id: account_id ? account_id : "",
      account_type: `${account_type}K Trading Combine`,
      reset_type: "trading",
      plan_id: planId,
      is_rebill_terms_accepted: isChecked,
      billing_info: {
        first_name: selectedCard?.first_name,
        last_name: selectedCard?.last_name,
        address1: selectedCard?.address1,
        city: selectedCard?.city,
        state: selectedCard?.state,
        zip: selectedCard?.zip,
        country: selectedCard?.country,
        email: selectedCard?.email,
        phone: "123456789",
      },
      card: {
        payment_token: "response.token",
        card_type: selectedCard?.card?.card_type,
        card_exp: selectedCard?.card?.card_expiry,
        card_number: selectedCard?.card?.card_number,
      },
      affiliatly_data: {
        id_user: affiliatlyCookieValue ? cookieArray[1].split("=")[1] : "",
        id_hash: affiliatlyCookieValue ? cookieArray[0].split("=")[1] : "",
        aff_uid: affiliatlyCookieValue ? cookieArray[2].split("=")[1] : "",
        coupon_code: couponName,
      },
    };

    // payment info submit event
    if (typeof window !== "undefined") {
      const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000);
      dataLayer = dataLayer || [];
      dataLayer.push({
        event: "payment_info_submitted",
        user_data: {
          item_id: `pis_${randomSevenDigitNumber}`,
          name: `${selectedCard?.first_name} ${selectedCard?.last_name}`,
          email: selectedCard?.email,
          phone: selectedCard?.phone,
          address1: selectedCard?.address1,
          zip: selectedCard?.zip,
        },
      });
      console.log("after form fill checkout data layer", dataLayer);
    }

    return data;
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();

    let data = handleData();
    let url = "";
    const customer_vault_id = selectedCard?.customer_vault_id;

    if (formType === "purchase") {
      handleLoader(true);
      url = `${process.env.LOCAL_BASE_URI}/subscription/create/`;
    } else if (formType === "purchaseFunded") {
      handleLoader(true);
      url = `${process.env.LOCAL_BASE_URI}/tradovate/assign-funded-account/`;
    } else if (formType === "purchaseLive") {
      handleLoader(true);
      url = `${process.env.LOCAL_BASE_URI}/tradovate/charge-data-fee/`;
    } else {
      // handleLoader(true);
      setIsLoading(true);
      url = `${process.env.LOCAL_BASE_URI}/tradovate/account-reset/`;
    }

    let payload = {
      ...data,
      customer_vault_id: customer_vault_id,
      account_name: accountName,
      payment_method: "worthy",
      is_rebill_terms_accepted: isChecked,
    };

    try {
      await axios
        .post(url, payload, {
          headers: { Authorization: `Bearer ${getAccessToken()}` },
        })
        .then((response) => {
          // setIsLoading(false);
          // if (formType === "purchaseFunded" || formType === "purchase") handleLoader(false);

          if (formType === "reset") {
            toast.success("Your account has been reset successfully.");
            // setTimeout(() => {
            setIsLoading(false);
            setRefreshAccounts(true);
            // }, 2000);
            setWorthyPaymentFailed("no");
            onResetSuccess();
          }

          if (formType === "purchase") {
            setIsLoading(false);
            setAddFundedPopup(true);
            setWorthyPaymentFailed("no");
            handleLoader(false);
            router.push("/dashboard");
            showNewAccountToast(response?.data?.account_name);
          }

          if (formType === "purchaseFunded") {
            setIsLoading(false);
            handleLoader(false);
            showNewAccountToast(response?.data?.account_name);
            setRefreshAccounts(true);
            onResetSuccess();
          }

          if (formType === "purchaseLive") {
            setIsLoading(false);
            handleLoader(false);
            console.log("response?.data?.account_name", response);
            toast.success(response?.data?.details);
            // showNewAccountToast(response?.data?.account_name);
            setRefreshAccounts(true);
            onResetSuccess();
          }

          if (typeof window !== "undefined") {
            const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000);
            data.item_id = `co_${randomSevenDigitNumber}`;
            dataLayer = dataLayer || [];
            delete data.card;
            dataLayer.push({
              event: "purchase",
              user_data: { data },
            });
          }
        })
        .catch((error) => {
          setWorthyPaymentFailed("yes");
          setIsLoading(false);
          handleLoader(false);
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          if (formType === "purchaseFunded" || formType === "purchase") handleLoader(false);
          console.log(error);
          toast.error(error?.response?.data?.error || "Something went wrong");
        });
    } catch (error) {
      console.log("catch error in axios", error);
      setIsLoading(false);
      if (formType === "purchaseFunded" || formType === "purchase") handleLoader(false);
      setWorthyPaymentFailed("yes");
      toast.error("Something went wrong");
    }
  };

  /**
   * Initialize Gateway for 3D Secure
   */
  const initializeGateway = () => {
    // console.log("initializeGateway selected card", selectedCard, formType, amount, accountType, newPrice);
    let data = handleData();

    try {
      const gateway = Gateway.create("checkout_public_34UpGw8VR222xRBc6v52g7P8G3va7h79");
      const threeDS = gateway.get3DSecure();

      //   console.log("initializeGateway data", data);

      const firstName = selectedCard?.first_name;
      const lastName = selectedCard?.last_name;
      const countryName = selectedCard?.country;
      const stateName = selectedCard?.state;
      const email = selectedCard?.email;
      const phone = "";
      const city = selectedCard?.city;
      const zip = selectedCard?.zip;
      const address1 = selectedCard?.address1;
      const customer_vault_id = selectedCard?.customer_vault_id;

      const options = {
        customerVaultId: customer_vault_id,
        currency: "USD",
        amount: newPrice !== null ? newPrice : amount,
        email: email,
        phone: phone,
        city: city,
        state: stateName,
        address1: address1,
        country: countryName,
        firstName: firstName,
        lastName: lastName,
        postalCode: zip,
      };

      const threeDSecureInterface = threeDS.createUI(options);

      // Use non-React controlled DOM node
      threeDSecureInterface.start("#threeDSMountPoint");

      threeDSecureInterface.on("challenge", () => {
        setIsLoading(false);
        console.log("e.cardHolderAuth");
        console.log("3DS Challenge initiated.");
      });

      threeDSecureInterface.on("error", (e) => {
        // console.error("3DS Error Event:", e.message);
        setWorthyPaymentFailed("yes");
        setIsLoading(false);
        toast.error(e.message);
      });

      threeDSecureInterface.on("complete", async (e) => {
        // console.log("3DS Complete:", e);

        if (e.cardHolderAuth === "verified") {
          console.log("3DS Verification Successful");
          let url = "";
          // if (formType === "purchase" || formType === "purchaseFunded") {
          //   url = `${process.env.LOCAL_BASE_URI}/subscription/create/`;
          // } else {
          //   url = `${process.env.LOCAL_BASE_URI}/tradovate/account-reset/`;
          // }

          // handleLoader(true);
          if (formType === "purchase") {
            url = `${process.env.LOCAL_BASE_URI}/subscription/create/`;
          } else if (formType === "purchaseFunded") {
            url = `${process.env.LOCAL_BASE_URI}/tradovate/assign-funded-account/`;
          } else {
            url = `${process.env.LOCAL_BASE_URI}/tradovate/account-reset/`;
          }

          await axios
            .post(
              url,
              {
                customer_vault_id: customer_vault_id,
                account_name: accountName,
                payment_method: "worthy",
                ...data,
                ...options,
                cavv: e.cavv,
                xid: e.xid,
                eci: e.eci,
                cardholder_auth: e.cardHolderAuth,
                three_ds_version: e.threeDsVersion,
                directory_server_id: e.directoryServerId,
                cardholder_info: e.cardHolderInfo === undefined ? null : e.cardHolderInfo,
              },
              { headers: { Authorization: `Bearer ${getAccessToken()}` } }
            )
            .then((response) => {
              setIsLoading(false);
              // if (formType === "purchaseFunded" || formType === "purchase") handleLoader(false);

              if (formType === "reset") {
                toast.success("Your account has been reset successfully.");
                setWorthyPaymentFailed("no");
                onResetSuccess();
                setRefreshAccounts(true);
              }

              if (formType === "purchase" || formType === "purchaseFunded") {
                setAddFundedPopup(true);
                toast.success("Account purchased successfully.");
                setWorthyPaymentFailed("no");
                setTimeout(() => {
                  // handleLoader(false)
                  router.push("/dashboard");
                  showNewAccountToast(response?.data?.account_name);
                }, 3000);
              }
              if (formType === "purchaseFunded") {
                toast.success("Account purchased successfully.");
                onResetSuccess();
              }

              if (typeof window !== "undefined") {
                const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000);
                data.item_id = `co_${randomSevenDigitNumber}`;
                dataLayer = dataLayer || [];
                delete data.card;
                dataLayer.push({
                  event: "purchase",
                  user_data: { data },
                });
              }
            })
            .catch((error) => {
              setWorthyPaymentFailed("yes");
              if (error?.response?.status === 401) {
                logOut();
                router.push("/login");
              }
              setIsLoading(false);
              // if (formType === "purchaseFunded" || formType === "purchase") handleLoader(false);
              console.log(error);
              toast.error(error?.response?.data?.error);
              // setTimeout(() => {
              //   location.reload();
              // }, 2000);
            });

          // toast.success("Payment successfully verified.");
        } else {
          setIsLoading(false);
          setWorthyPaymentFailed("yes");
          console.error("3DS Verification Failed");
          toast.error("3DS Verification Failed.");
          // setTimeout(() => {
          //   location.reload();
          // }, 3000);
        }

        unmount3DSecure();
      });

      threeDSecureInterface.on("failure", (e) => {
        setWorthyPaymentFailed("yes");
        console.error("3DS Failure:", e);
        toast.error("3DSecure failed. Please try again.");
        setIsLoading(false);
        unmount3DSecure();
        // setTimeout(() => {
        //   location.reload();
        // }, 3000);
      });
    } catch (error) {
      setWorthyPaymentFailed("yes");
      console.error("Error initializing 3DSecure:", error);
      toast.error("Error initializing 3DSecure.");
      setIsLoading(false);
      unmount3DSecure();
      // setTimeout(() => {
      //   location.reload();
      // }, 3000);
    }
  };

  /**
   * Function to unmount and clean up resources
   */
  const unmount3DSecure = () => {
    try {
      // Remove the 3DS mount point safely
      const mountPoint = document.getElementById("threeDSMountPoint");
      if (mountPoint && document.body.contains(mountPoint)) {
        document.body.removeChild(mountPoint);
        setIsLoading(false);
        console.log("Unmounted 3DS mount point.");
      } else {
        console.warn("3DS mount point not found or already removed.");
      }

      // Remove the Gateway.js script safely
      if (threeDSecureScriptRef.current && document.body.contains(threeDSecureScriptRef.current)) {
        document.body.removeChild(threeDSecureScriptRef.current);
        threeDSecureScriptRef.current = null;
        console.log("Removed Gateway.js script.");
        setIsLoading(false);
      } else {
        console.warn("Gateway.js script not found or already removed.");
      }

      setIsLoading(false);
    } catch (error) {
      setWorthyPaymentFailed("yes");
      setIsLoading(false);
      console.error("Error during 3DS cleanup:", error);
    }
  };

  return (
    <>
      <div id="threeDSMountPoint"></div>
      {isLoading && (
        <div className="loader-popup-container payment-loader">
          <div className="backdrop"></div>
          <div className="loader-popup position-relative">
            <br />
            Processing your request, please wait...
            <div className="btn-loading-page-center"></div>
          </div>
        </div>
      )}
      {!isShowAddNew && (
        <div className="acc-dropdown-box mt-2 mb-4" onClick={handlePopupDropDown}>
          {!selectedCard && <div style={{ color: "#888" }}>Select Card</div>}
          {selectedCard && (
            <div className="d-flex justify-content-between w-100" style={{ marginRight: "17px" }}>
              <div className="display-brand">
                {selectedCard.card.card_type == "visa" ? (
                  <Image Image width={40} height={20} src="/assets/img/visa-card.png" alt="visa" />
                ) : selectedCard.card.card_type == "mastercard" ? (
                  <Image Image width={40} height={20} src="/assets/img/master-card.png" alt="mc" />
                ) : selectedCard.card.card_type == "discover" ? (
                  <Image Image width={40} height={20} src="/assets/img/discover-card.png" alt="mc" />
                ) : (
                  ""
                )}
              </div>
              <div className="card-last">{selectedCard.card.card_number}</div>
              <div className="card-exp">{selectedCard.card.card_expiry}</div>
            </div>
          )}
          <span className="caret">
            {!popupCaretUp ? (
              <i className="fa-solid fa-caret-down" style={{ color: "white" }}></i>
            ) : (
              <i className="fa-solid fa-caret-up" style={{ color: "white" }}></i>
            )}
          </span>
          {popupCaretUp && (
            <div className="acc-dropdown-popup-list">
              {/* {isChecked && <div style={{ padding: '5px 10px' }} onClick={handleAddNewCard} >Add New Card</div>} */}
              {cardList &&
                cardList.map((item) => (
                  <div
                    key={item.card.card_expiry}
                    className="dropdown-list-data d-flex justify-content-between"
                    onClick={() => handlePopupDropdownData(item)}
                  >
                    <div className="display-brand">
                      {item.card.card_type == "visa" ? (
                        <Image Image width={40} height={20} src="/assets/img/visa-card.png" alt="visa" />
                      ) : item.card.card_type == "mastercard" ? (
                        <Image Image width={40} height={20} src="/assets/img/master-card.png" alt="mc" />
                      ) : item.card.card_type == "discover" ? (
                        <Image Image width={40} height={20} src="/assets/img/discover-card.png" alt="mc" />
                      ) : (
                        ""
                      )}
                    </div>
                    <div className="card-last">{item.card.card_number}</div>
                    <div className="card-exp">{item.card.card_expiry}</div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {(formType === "purchase" || formType === "reset") && (
        <div>
          <hr />
          {newPrice && (
            <div
              style={{
                color: "#78d8ff",
                textAlign: "center",
                fontSize: "18px",
                textTransform: "uppercase",
                marginBottom: "1em",
              }}
            >
              Discounted Price - ${newPrice}
            </div>
          )}
          {/* <div className="coupon-col-centered">
            <div className="coupon-aligned">
              <input
                type="text"
                name="coupon"
                placeholder="Coupon Code"
                value={couponName}
                onChange={(e) => setCouponName(e.target.value)}
                className="coupon-input"
              />
              <button
                type="button"
                onClick={verifyCoupon}
                className="coupon-button"
              >
                Apply
              </button>
            </div>
          </div> */}
          {/* {priceId !== 's2f' && 
          <> */}
          <div className="two-column coupon-col">
            <div className="payment-field">
              <input
                type="text"
                name="coupon"
                placeholder="Coupon Code"
                value={couponName}
                onChange={(e) => setCouponName(e.target.value)} // Use ref to access first name
              />
            </div>
            <div className="payment-field">
              <button type="button" onClick={verifyCoupon} className="btn btn-success position-relative coupon-btn">
                Apply
              </button>
            </div>
          </div>
          <hr />
          {/* </>} */}
        </div>
      )}

      <button disabled={!isChecked} className="btn btn-primary mt-2 position-relative d-flex mx-auto px-5" onClick={handleSubmitPayment}>
        Make Payment {isLoading && <div className="btn-loading1"></div>}
      </button>
    </>
  );
}

export default WorthyPaymentSavedCard;
