"use client";

import React, { useEffect, useState, useRef } from "react";
import { Country, State } from "country-state-city";
import axios from "axios";
import { useRouter } from "next/navigation";
import CountryDropdown from "../Dropdown/CountryDropdown";
import StateDropdown from "../Dropdown/StateDropdown";
import { getAccessToken, logOut } from "@/utils/auth";
import { useUserStore } from "@/app/stores/userStore";
import ConfirmationModal from "../Popup/Confirmation/confirmationModal";
import { showNewAccountToast } from "@/app/Components/Toast/NewAccount";
import { useToast } from "../Toast/ToastProvider";
import { handleKeyPress } from "@/utils/generic";

const PaymentForm = ({
  planId = "",
  accountType = "",
  accountName = "",
  formType = "",
  account_id = "",
  amount = "",
  onCardSvaed,
  onDiscountedAmount,
  isChecked = false,
  onResetSuccess,
  takeConfirmation = false,
  handleLoader,
  priceId,
}) => {
  const toast = useToast();

  const [paymentInfo, setPaymentInfo] = useState(null);
  const [countryCode, setCountryCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [newPrice, setNewPrice] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();
  const gatewayRef = useRef(null);
  // Use ref to directly access form fields
  const scriptRef = useRef(null); // To keep track of the script element
  const firstNameRef = useRef();
  const lastNameRef = useRef();
  const countryNameRef = useRef();
  const stateNameRef = useRef();
  const emailRef = useRef();
  const phoneRef = useRef();
  const cityRef = useRef();
  const zipRef = useRef();
  const addressRef = useRef();
  const couponRef = useRef();
  const accountTypeRef = useRef(accountType);
  const accountNameRef = useRef(accountName);
  const planIdRef = useRef(planId);
  const accountFormTypeRef = useRef(formType);
  const account_idRef = useRef(account_id);
  const amountRef = useRef(amount);
  // const accountRefRef = useRef(accountRef);
  const threeDSecureScriptRef = useRef(null);
  const isFirstRender = useRef(true);
  useEffect(() => {
    accountTypeRef.current = accountType;
    accountNameRef.current = accountName;
    planIdRef.current = planId;
    accountFormTypeRef.current = formType;
    account_idRef.current = account_id;
    amountRef.current = amount;
    // accountRefRef.current = accountRef;
  }, [accountType, accountName, formType, account_id, amount, planId]);

  const setCoupon = useUserStore((state) => state.setCoupon);
  const setWorthyPaymentFailed = useUserStore((state) => state.setWorthyPaymentFailed);
  const setCouponAmountAfterApply = useUserStore((state) => state.setCouponAmountAfterApply);
  const globalAccountName = useUserStore((state) => state.globalAccountName);
  const setAddFundedPopup = useUserStore((state) => state.setAddFundedPopup);
  const setRefreshAccounts = useUserStore((state) => state.setRefreshAccounts);
  // const planId = useUserStore((state) => state.planId);
  // console.log('planId planId planId',planId)

  // useEffect(()=> {
  //   console.log('sfgsfsdfsdf');
  //   setAddFundedPopup(true);
  // },[])

  useEffect(() => {
    // console.log(setAddFundedPopup);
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

  const handleInputChange = () => {
    if (
      firstNameRef.current?.value &&
      lastNameRef.current?.value &&
      countryNameRef.current?.value &&
      stateNameRef.current?.value &&
      emailRef.current?.value &&
      phoneRef.current?.value &&
      cityRef.current?.value &&
      zipRef.current?.value &&
      addressRef.current?.value
    ) {
      setIsButtonDisabled(false);
    } else {
      setIsButtonDisabled(true);
    }
  };
  /**
   * Handle Form Submission
   */
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    try {
      // Load Collect.js script dynamically
      await loadCollectJSScript();

      if (window.CollectJS) {
        console.log("Starting CollectJS payment request...");
        window.CollectJS.configure({
          callback: function (response) {
            console.log("Tokenization response:", response); //TOKEN WITH CARD INFO IN RESPONSE
            handleSubmitfn(response);
          },
        });
        window.CollectJS.startPaymentRequest();
      } else {
        setWorthyPaymentFailed("yes");

        throw new Error("CollectJS is not available after loading.");
      }
    } catch (error) {
      setWorthyPaymentFailed("yes");

      console.error("Error in handleFormSubmit:", error);
      toast.error(error.message || "An error occurred while processing your payment.");
    } finally {
      setIsLoading(false);
      unloadCollectJSScript();
    }
  };

  /**
   * Dynamically load Collect.js script
   */
  const loadCollectJSScript = () => {
    return new Promise((resolve, reject) => {
      if (scriptRef.current) {
        console.warn("Collect.js script already loaded.");
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://worthypayments.transactiongateway.com/token/Collect.js";
      script.setAttribute("data-tokenization-key", "ztUg6m-Azn8JM-3e2X52-494pvB");
      script.async = true;
      document.body.appendChild(script);
      scriptRef.current = script;

      script.onload = () => {
        if (window.CollectJS) {
          console.log("CollectJS loaded successfully.");
          resolve();
        } else {
          console.error("CollectJS is not available.");
          reject(new Error("CollectJS failed to initialize."));
        }
      };

      script.onerror = () => {
        setWorthyPaymentFailed("yes");

        console.error("Failed to load Collect.js script.");
        reject(new Error("Failed to load Collect.js script."));
      };
    });
  };

  /**
   * Cleanup Collect.js script
   */
  const unloadCollectJSScript = () => {
    if (scriptRef.current) {
      document.body.removeChild(scriptRef.current);
      scriptRef.current = null;
      console.log("CollectJS script removed.");
    }
  };

  const handleSubmitfn = async (response) => {
    // Get the values from the refs
    const firstName = firstNameRef.current.value;
    const lastName = lastNameRef.current.value;
    const countryName = countryNameRef.current.value;
    const stateName = stateNameRef.current.value;
    const email = emailRef.current.value;
    const phone = phoneRef.current.value;
    const city = cityRef.current.value;
    const zip = zipRef.current.value;
    const address1 = addressRef.current.value;

    if (typeof window !== "undefined") {
      const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000);
      dataLayer = dataLayer || [];
      dataLayer.push({
        event: "payment_info_submitted",
        user_data: {
          item_id: `pis_${randomSevenDigitNumber}`,
          name: `${firstName} ${lastName}`,
          email,
          phone,
          address1,
          zip,
        },
      });
      console.log("after form fill checkout data layer", dataLayer);
    }

    setIsLoading(true);
    // console.log('handleSubmitfn ',response);
    if (response.token) {
      // console.log('formtype ', accountFormTypeRef.current);

      let url = "";
      let data;

      // different types of data with dynamic api's according purposes
      if (accountFormTypeRef.current === "purchase") {
        handleLoader(true);
        url = `${process.env.LOCAL_BASE_URI}/subscription/create/`;
        const affiliatlyCookieValue = getCookieValue("affiliatly_v3");
        // console.log(affiliatlyCookieValue)
        let cookieArray;
        if (affiliatlyCookieValue) {
          cookieArray = affiliatlyCookieValue.split("&");
        }
        data = {
          account_type: accountType,
          plan_id: planId,
          payment_method: "worthy",
          is_rebill_terms_accepted: isChecked,
          billing_info: {
            first_name: firstName,
            last_name: lastName,
            address1: address1,
            city: city,
            state: stateName,
            zip: zip,
            country: countryName,
            email: email,
            phone: phone,
          },
          card: {
            payment_token: response.token,
            card_type: response.card.type,
            card_exp: response.card.exp,
            card_number: response.card.number,
          },
          affiliatly_data: {
            id_user: affiliatlyCookieValue ? cookieArray[1].split("=")[1] : "",
            id_hash: affiliatlyCookieValue ? cookieArray[0].split("=")[1] : "",
            aff_uid: affiliatlyCookieValue ? cookieArray[2].split("=")[1] : "",
            coupon_code: couponRef?.current?.value ?? "",
          },
        };
      } else if (accountFormTypeRef.current === "purchaseFunded") {
        handleLoader(true);
        url = `${process.env.LOCAL_BASE_URI}/tradovate/assign-funded-account/`;
        const affiliatlyCookieValue = getCookieValue("affiliatly_v3");
        // console.log(affiliatlyCookieValue)
        // console.log("account_type.current", account_type);
        let cookieArray;
        if (affiliatlyCookieValue) {
          cookieArray = affiliatlyCookieValue.split("&");
        }
        data = {
          account_type: accountType,
          account_id: account_id ? account_id : "",
          account_name: accountName ? accountName : "",
          plan_id: planId,
          payment_method: "worthy",
          is_rebill_terms_accepted: isChecked,
          billing_info: {
            first_name: firstName,
            last_name: lastName,
            address1: address1,
            city: city,
            state: stateName,
            zip: zip,
            country: countryName,
            email: email,
            phone: phone,
          },
          card: {
            payment_token: response.token,
            card_type: response.card.type,
            card_exp: response.card.exp,
            card_number: response.card.number,
          },
          affiliatly_data: {
            id_user: affiliatlyCookieValue ? cookieArray[1].split("=")[1] : "",
            id_hash: affiliatlyCookieValue ? cookieArray[0].split("=")[1] : "",
            aff_uid: affiliatlyCookieValue ? cookieArray[2].split("=")[1] : "",
            coupon_code: couponRef?.current?.value ?? "",
          },
        };
      } else if (accountFormTypeRef.current === "purchaseLive") {
        handleLoader(true);
        url = `${process.env.LOCAL_BASE_URI}/tradovate/charge-data-fee/`;
        const affiliatlyCookieValue = getCookieValue("affiliatly_v3");
        // console.log(affiliatlyCookieValue)

        let cookieArray;
        if (affiliatlyCookieValue) {
          cookieArray = affiliatlyCookieValue.split("&");
        }
        data = {
          account_type: accountType,
          account_id: account_id ? account_id : "",
          account_name: accountName ? accountName : "",
          plan_id: planId,
          payment_method: "worthy",
          is_rebill_terms_accepted: isChecked,
          billing_info: {
            first_name: firstName,
            last_name: lastName,
            address1: address1,
            city: city,
            state: stateName,
            zip: zip,
            country: countryName,
            email: email,
            phone: phone,
          },
          card: {
            payment_token: response.token,
            card_type: response.card.type,
            card_exp: response.card.exp,
            card_number: response.card.number,
          },
          affiliatly_data: {
            id_user: affiliatlyCookieValue ? cookieArray[1].split("=")[1] : "",
            id_hash: affiliatlyCookieValue ? cookieArray[0].split("=")[1] : "",
            aff_uid: affiliatlyCookieValue ? cookieArray[2].split("=")[1] : "",
            coupon_code: couponRef?.current?.value ?? "",
          },
        };
      } else if (accountFormTypeRef.current === "reset") {
        url = `${process.env.LOCAL_BASE_URI}/tradovate/account-reset/`;
        const affiliatlyCookieValue = getCookieValue("affiliatly_v3");

        let cookieArray;
        if (affiliatlyCookieValue) {
          cookieArray = affiliatlyCookieValue.split("&");
        }
        data = {
          account_id: account_idRef.current,
          reset_type: "trading",
          affiliatly_data: {
            id_user: affiliatlyCookieValue ? cookieArray[1].split("=")[1] : "",
            id_hash: affiliatlyCookieValue ? cookieArray[0].split("=")[1] : "",
            aff_uid: affiliatlyCookieValue ? cookieArray[2].split("=")[1] : "",
            coupon_code: couponRef?.current?.value ?? "",
          },
          plan_id: planId,
          billing_info: {
            first_name: firstName,
            last_name: lastName,
            address1: address1,
            city: city,
            state: stateName,
            zip: zip,
            country: countryName,
            email: email,
            phone: phone,
          },
          card: {
            payment_token: response.token,
            card_type: response.card.type,
            card_exp: response.card.exp,
            card_number: response.card.number,
          },
        };
      } else if (accountFormTypeRef.current === "saveCard") {
        url = `${process.env.LOCAL_BASE_URI}/subscription/add-card/`;
        data = {
          plan_id: planId,
          billing_info: {
            first_name: firstName,
            last_name: lastName,
            address1: address1,
            city: city,
            state: stateName,
            zip: zip,
            country: countryName,
            email: email,
            phone: phone,
          },
          card: {
            payment_token: response.token,
            card_type: response.card.type,
            card_exp: response.card.exp,
            card_number: response.card.number,
          },
        };
      }

      try {
        const axiosValue = await axios
          .post(url, data, {
            headers: { Authorization: `Bearer ${getAccessToken()}` },
          })
          .then((response) => {
            setIsLoading(false);
            // setWorthyPaymentFailed("yes");
            if (accountFormTypeRef.current === "reset") {
              onResetSuccess();
              setRefreshAccounts(true);
              toast.success("Your account has been reset successfully.");
            }

            if (accountFormTypeRef.current === "purchaseLive") {
              setRefreshAccounts(true);
              onResetSuccess();
              toast.success(response?.data?.details);
            }

            // repsonse save card
            if (accountFormTypeRef.current === "saveCard") {
              // console.log('Calling onCardSvaed...');
              if (onCardSvaed) {
                onCardSvaed(false); // Make sure this function exists and is callable
              } else {
                console.error("onCardSvaed is not defined");
              }
              toast.success("Card Saved Successfully!.");
            }

            // repsonse purchased
            if (accountFormTypeRef.current === "purchase" || accountFormTypeRef.current === "purchaseFunded") {
              showNewAccountToast(response?.data?.account_name);
              if (accountFormTypeRef.current === "purchase") router.push("/dashboard");
            }
            setWorthyPaymentFailed("no");
          })
          .catch((error) => {
            setIsLoading(false);
            setWorthyPaymentFailed("yes");
            if (accountFormTypeRef.current === "purchaseFunded" || accountFormTypeRef.current === "purchase") handleLoader(false);
            // console.log("catch response in axios", error);
            if (error?.response?.data?.error) {
              toast.error(error.response.data.error);
            } else {
              toast.error("Something went wrong on Tradovate. Please try again after some time");
            }
          });
      } catch (error) {
        // console.log("catch error in axios", error);
        setIsLoading(false);
        if (accountFormTypeRef.current === "purchaseFunded" || accountFormTypeRef.current === "purchase") handleLoader(false);
        setWorthyPaymentFailed("yes");
        toast.error("Something went wrong");
      } finally {
        handleLoader(false);
      }
    } else {
      console.log("No payment token available.");
    }
  };

  /**
   * Start the 3D Secure process
   */
  const start3DSecure = (successId, data) => {
    const gatewayScript = document.createElement("script");
    gatewayScript.src = "https://worthypayments.transactiongateway.com/js/v1/Gateway.js";
    gatewayScript.async = true;
    document.body.appendChild(gatewayScript);

    gatewayScript.onload = () => {
      if (window.Gateway) {
        initializeGateway(successId, data); // pass to 3d secure
      } else {
        console.error("Gateway.js failed to load.");
        unmount3DSecure();
      }
    };

    gatewayScript.onerror = () => {
      setWorthyPaymentFailed("yes");

      console.error("Failed to load Gateway.js script.");
      unmount3DSecure();
    };
  };

  /**
   * Initialize Gateway for 3D Secure
   */
  const initializeGateway = (successId, data) => {
    try {
      const gateway = Gateway.create("checkout_public_34UpGw8VR222xRBc6v52g7P8G3va7h79");
      const threeDS = gateway.get3DSecure();

      // console.log("initializeGateway data", data);
      // console.log("accountFormTypeRef", accountFormTypeRef.current);

      const firstName = firstNameRef.current.value;
      const lastName = lastNameRef.current.value;
      const countryName = countryNameRef.current.value;
      const stateName = stateNameRef.current.value;
      const email = emailRef.current.value;
      const phone = phoneRef.current.value;
      const city = cityRef.current.value;
      const zip = zipRef.current.value;
      const address1 = addressRef.current.value;

      const options = {
        customerVaultId: successId,
        currency: "USD",
        amount: amountRef.current,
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
        // console.log("e.cardHolderAuth");
        // console.log("3DS Challenge initiated.");
      });

      threeDSecureInterface.on("error", (e) => {
        setWorthyPaymentFailed("yes");

        // console.error("3DS Error Event:", e.message);
        setIsLoading(false);
        toast.error(e.message);
      });

      threeDSecureInterface.on("complete", async (e) => {
        // console.log("3DS Complete:", e);

        if (e.cardHolderAuth === "verified") {
          // console.log("3DS Verification Successful");
          let url = "";
          if (accountFormTypeRef.current === "purchase") {
            handleLoader(true);
            url = `${process.env.LOCAL_BASE_URI}/subscription/create/`;
          } else if (accountFormTypeRef.current === "purchaseFunded") {
            handleLoader(true);
            url = `${process.env.LOCAL_BASE_URI}/tradovate/assign-funded-account/`;
          } else {
            url = `${process.env.LOCAL_BASE_URI}/tradovate/account-reset/`;
          }

          await axios
            .post(
              url,
              {
                customer_vault_id: successId,
                plan_id: planId,
                ...data,
                ...options,
                payment_method: "worthy",
                account_name: accountName,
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
              // console.log(response);
              setIsLoading(false);
              if (accountFormTypeRef.current === "reset") {
                onResetSuccess();
                setRefreshAccounts(true);
                setWorthyPaymentFailed("no");
                toast.success("Your account has been reset successfully.");
              }

              if (accountFormTypeRef.current === "purchase" || accountFormTypeRef.current === "purchaseFunded") {
                setWorthyPaymentFailed("no");
                setAddFundedPopup(true);
                toast.success("Account purchased successfully.");
                setTimeout(() => {
                  handleLoader(false);
                  router.push("/dashboard");
                }, 3000);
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
                // console.log("after form fill checkout data layer", dataLayer);
              }
            })
            .catch((error) => {
              if (error?.response?.status === 401) {
                logOut();
                router.push("/login");
              }
              if (accountFormTypeRef.current === "purchase" || accountFormTypeRef.current === "purchaseFunded") handleLoader(false);
              setWorthyPaymentFailed("yes");
              setIsLoading(false);
              // console.log(error);
              toast.error(error?.response?.data?.error);
            });

          // toast.success("Payment successfully verified.");
        } else {
          console.error("3DS Verification Failed");
          toast.error("3DS Verification Failed.");
          setWorthyPaymentFailed("yes");
          setIsLoading(false);

          // setTimeout(() => {
          //   location.reload();
          // }, 3000);
        }

        unmount3DSecure();
      });

      threeDSecureInterface.on("failure", (e) => {
        console.error("3DS Failure:", e);
        toast.error("3DSecure failed. Please try again.");
        setIsLoading(false);
        unmount3DSecure();
        setWorthyPaymentFailed("yes");

        // setTimeout(() => {
        //   location.reload();
        // }, 3000);
      });
    } catch (error) {
      console.error("Error initializing 3DSecure:", error);
      toast.error("Error initializing 3DSecure.");
      setIsLoading(false);
      unmount3DSecure();
      setWorthyPaymentFailed("yes");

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
        console.log("Unmounted 3DS mount point.");
      } else {
        console.warn("3DS mount point not found or already removed.");
      }

      // Remove the Gateway.js script safely
      if (threeDSecureScriptRef.current && document.body.contains(threeDSecureScriptRef.current)) {
        document.body.removeChild(threeDSecureScriptRef.current);
        threeDSecureScriptRef.current = null;
        console.log("Removed Gateway.js script.");
      } else {
        console.warn("Gateway.js script not found or already removed.");
      }

      setIsLoading(false);
    } catch (error) {
      setWorthyPaymentFailed("yes");

      console.error("Error during 3DS cleanup:", error);
    }
  };

  // extract cookie
  const getCookieValue = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
  };

  const handleCountry = (countryCode) => {
    const country = Country.getAllCountries().find((c) => c.isoCode === countryCode);
    countryNameRef.current.value = country?.name || "";
    countryNameRef.current.value = countryCode;
    handleInputChange();
    setCountryCode(countryCode);
  };

  const handleState = (stateCode) => {
    const state = State.getStatesOfCountry(countryCode).find((c) => c.isoCode === stateCode);
    stateNameRef.current.value = state?.name || "";
    handleInputChange();
  };

  const verifyCoupon = async () => {
    const account_type = parseInt(accountType.replace(/\D/g, ""), 10);
    console.log("📢[OldWorthyPayment.js:734]: account_type: ", account_type);

    setCoupon(couponRef.current.value.trim()); // set coupon code to global variable

    let userContextValue = "";
    if (accountFormTypeRef.current === "purchase") {
      userContextValue = "Subscription";
    } else if (accountNameRef.current.includes("FUNDED")) {
      userContextValue = "Funded";
    } else {
      userContextValue = "Reset";
    }

    try {
      await axios
        .post(
          `${process.env.LOCAL_BASE_URI}/subscription/validate-coupon/`,
          {
            coupon_code: couponRef.current.value.trim(),
            usage_context: userContextValue,
            account_type: `${account_type}K Trading Combine`,
            plan_id: planId,
            // account_type: accountType,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          const calculatePercentageValue = (response.data.discount * Number(amount)) / 100;
          const calculateDiscountedValue = Number(amount) - calculatePercentageValue;
          amountRef.current = calculateDiscountedValue;
          setNewPrice(calculateDiscountedValue.toFixed(2));
          setCouponAmountAfterApply(calculateDiscountedValue);

          toast.success("Coupon code applied successfully!");
          onDiscountedAmount(calculateDiscountedValue.toFixed(2));
        })
        .catch((error) => {
          toast.error(error.response.data.error);
          console.log(error);
        });

      // .then((response) => {
      //   const calculatePercentageValue = (response.data.discount * Number(amount)) / 100;
      //   const calculateDiscountedValue = Number(amount) - calculatePercentageValue;
      //   amountRef.current = calculateDiscountedValue;
      //   setNewPrice(calculateDiscountedValue.toFixed(2));
      //   setCouponAmountAfterApply(calculateDiscountedValue);

      //   toast.success("Coupon code applied successfully!", {
      //     position: "top-center",
      //     duration: 5000,
      //   });
      //   onDiscountedAmount(calculateDiscountedValue.toFixed(2));
      // });
    } catch (error) {
      toast.error(error.response.data.error);
      console.log(error);
    }
  };

  const addFundedAcc = async () => {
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
        toast.success(response.data.details);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        toast.error(error.response.data.error);
      });
  };

  // const handleConfirm = async() => {
  //   await addFundedAcc();
  //   setShowConfirm(false);
  // }

  return (
    <div>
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
      <form className="theForm" autoComplete="off" onSubmit={handleFormSubmit}>
        <input type="hidden" name="variant" value="inline" />
        <input type="hidden" name="amount" value="5.00" />
        <div className="formInner">
          <div className="two-column">
            <div className="payment-field">
              <input
                type="text"
                name="fname"
                placeholder="First Name"
                ref={firstNameRef} // Use ref to access first name
                onInput={handleInputChange}
                autoComplete="new-password"
                onKeyPress={handleKeyPress}
              />
            </div>
            <div className="payment-field">
              <input
                type="text"
                name="lname"
                placeholder="Last Name"
                ref={lastNameRef} // Use ref to access last name
                onInput={handleInputChange}
                autoComplete="new-password"
                onKeyPress={handleKeyPress}
              />
            </div>
          </div>

          <div className="one-column">
            <CountryDropdown onSelectCountry={handleCountry} countries={Country.getAllCountries()} />
          </div>
          <div className="one-column">
            {countryCode && <StateDropdown onSelectState={handleState} states={State.getStatesOfCountry(countryCode)} />}
          </div>

          <div className="two-column">
            <div className="payment-field">
              <input
                type="email"
                name="email"
                placeholder="Email"
                ref={emailRef} // Use ref to access first name
                autoComplete="new-password"
              />
            </div>
            <div className="payment-field">
              <input
                type="text"
                name="phone"
                placeholder="phone"
                ref={phoneRef} // Use ref to access last name
                onInput={handleInputChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="two-column">
            <div className="payment-field">
              <input
                type="text"
                name="city"
                placeholder="City"
                ref={cityRef} // Use ref to access first name
                onInput={handleInputChange}
                autoComplete="new-password"
                onKeyPress={handleKeyPress}
              />
            </div>
            <div className="payment-field">
              <input
                type="text"
                name="zip"
                placeholder="Zip"
                ref={zipRef} // Use ref to access last name
                onInput={handleInputChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="two-column">
            <div className="payment-field">
              <input
                type="text"
                name="address1"
                placeholder="Address"
                ref={addressRef} // Use ref to access first name
                onInput={handleInputChange}
                autoComplete="new-password"
                onKeyPress={handleKeyPress}
              />
            </div>
          </div>

          {/* Hidden inputs to store the values */}
          <input type="hidden" ref={countryNameRef} />
          <input type="hidden" ref={stateNameRef} />

          <div className="separator"></div>
          <div id="payment-fields">
            <div className="payment-field" id="ccnumber"></div>
            <div className="payment-field" id="ccexp"></div>
            <div className="payment-field" id="cvv"></div>
          </div>
        </div>

        {(accountFormTypeRef.current === "purchase" || accountFormTypeRef.current === "reset") && (
          <div>
            <hr />
            {newPrice && (
              <div
                className="discounted-price"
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
            {/* <div className="coupon-wrapper-container">
              <div className="coupon-wrapper">
                <input
                  type="text"
                  name="coupon"
                  placeholder="Coupon Code"
                  ref={couponRef}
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
            {/* {priceId !== 's2f' && ( */}
            {/* <> */}
            <div className="two-column coupon-col">
              <div className="payment-field">
                <input
                  type="text"
                  name="coupon"
                  placeholder="Coupon Code"
                  ref={couponRef} // Use ref to access first name
                />
              </div>
              <div className="payment-field">
                <button type="button" onClick={verifyCoupon} className="btn btn-success position-relative coupon-btn">
                  Apply
                </button>
              </div>
            </div>
            <hr />
            {/* </> */}
            {/* )} */}
          </div>
        )}
        <button
          disabled={isButtonDisabled || !isChecked}
          type="submit"
          id="payButton"
          className="btn btn-primary btn-block position-relative mx-auto d-flex px-5"
        >
          {accountFormTypeRef.current === "saveCard" ? "Save Card" : "Make Payment"}
        </button>
      </form>
      {/* {
        showConfirm && (
          <ConfirmationModal
            show={showConfirm}
            message="Are you sure you want to activate your funded account?"
            onCancel={() => setShowConfirm(false)}
            onConfirm={() => handleConfirm}
          />
        )
      } */}
    </div>
  );
};

export default PaymentForm;
