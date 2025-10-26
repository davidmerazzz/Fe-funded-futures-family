"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/app/stores/userStore";
import { getAccessToken, logOut } from "@/utils/auth";
import { useToast } from "../Toast/ToastProvider";
import { handleKeyPress } from "@/utils/generic";

function Form({ payoutType }) {
  const toast = useToast()
  const router = useRouter();
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [accountName, setAccountName] = useState("");
  const [wiseEmail, setWiseEmail] = useState("");
  const [wiseUsername, setWiseUsername] = useState("");
  const [riseUsername, setRiseUsername] = useState("");
  const [riseEmail, setRiseEmail] = useState("");
  const [achAccountNumber, setAchAccountNumber] = useState("");
  const [wireAccountNumber, setWireAccountNumber] = useState("");
  const [achRoutingNumber, setAchRoutingNumber] = useState("");
  const [wireRoutingNumber, setWireRoutingNumber] = useState("");
  const [address, setAddress] = useState("");
  const [achAccountName, setAchAccountName] = useState("");
  const [achDetails, setAchDetails] = useState("");
  const [wireDetails, setWireDetails] = useState("");

  const [balance, setBalance] = useState("");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [currency, setCurrency] = useState(null);

  const [firstPayoutOverTwoHundred, setFirstPayoutOverTwoHundred] = useState(false);
  const [doesNotExceedFifty, setDoesNotExceedFifty] = useState(false);
  const [isChecked, setisChecked] = useState(false);
  const [acknoledgement, setAcknoledgement] = useState(false);
  const [btnSubmitStatus, setBtnSubmitStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [files, setFiles] = useState([]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const filteredFiles = selectedFiles.filter((file) => !file.type.startsWith("video/"));
    setFiles((prevFiles) => [...prevFiles, ...filteredFiles]);
  };

  const handleRemove = (fileToRemove) => {
    setFiles((prevFiles) => prevFiles.filter((file) => file !== fileToRemove));
  };

  const globalAccountName = useUserStore((state) => state.globalAccountName);
  const accountProfit = useUserStore((state) => state.profit);
  const options = [
    { value: "USD", label: "USD" },
    { value: "EURO", label: "Euro" },
  ];

  const getPersonalInfo = async () => {
    // setLoading(true);

    axios
      .get(`${process.env.LOCAL_BASE_URI}/accounts/personal-info/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        // setLoading(false);
        // console.log('getPersonalInfo payout form',response)
        setFname(response.data[0].user.first_name);
        setLname(response.data[0].user.last_name);
        setEmail(response.data[0].user.email);
        setUsername(response.data[0].user.username);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        // Handle error
        console.error("Error fetching data:", error);
      });
  };

  useEffect(() => {
    getPersonalInfo();
  }, []);
  useEffect(() => {
    setAccountName(globalAccountName);
    setBalance(accountProfit);
  }, [globalAccountName, accountProfit]);

  // select
  // const handleOptionChange = (event) => {
  //     setCurrency(event.target.value);
  // };

  // checkboxes
  // const handleFirstPayoutOverTwoHundred = (event) => {
  //     setFirstPayoutOverTwoHundred(event.target.checked);
  // };

  // const handleDoesNotExceedFifty = (event) => {
  //     setDoesNotExceedFifty(event.target.checked);
  // };

  const handleisChecked = (event) => {
    setisChecked(event.target.checked);
  };

  const handleAcknoledgement = (event) => {
    setAcknoledgement(event.target.checked);
  };

  const submitPayout = async (e) => {
    e.preventDefault();

    // let payout_method = '';
    setIsLoading(true);

    // if (payoutType === 'handleWise') {
    //     payout_method = 'WISE';
    // } else if (payoutType === 'handleWire') {
    //     payout_method = 'WIRE';
    // } else if (payoutType === 'handleAch') {
    //     payout_method = 'ACH';
    // } else if (payoutType === 'handleRise') {
    //     payout_method = 'RISE';
    // }

    await axios
      .post(
        `${process.env.LOCAL_BASE_URI}/tradovate/payout/`,
        {
          account_name: accountName,
          payout_method: "RISE",
          payout_amount: payoutAmount,
          rise_email: riseEmail,
          // wise_username: wiseUsername,
          // rise_username: riseUsername,
          // ach_account_number: achAccountNumber,
          // ach_routing_number: achRoutingNumber,
          // ach_legal_name: achAccountName,
          // ach_additional_details: achDetails,
          // wire_account_number: wireAccountNumber,
          // wire_routing_number: wireRoutingNumber,
          // wire_full_address: address,
          // wire_additional_details: wireDetails,
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      )
      .then((response) => {
        setBtnSubmitStatus(true);
        toast.success(
          "Your payout request is now in process! It will take approximately 2-5 business days to reach your bank. Keep an eye out for an email notification once it’s sent. Thank you for being part of Funded Futures Family—keep up the great work!"
        );
        setIsLoading(false);
        router.push("/dashboard");
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
        toast.error(error.response.data.error);
        setIsLoading(false);
      });
  };

  return (
    <>
      <div className="container payoutTypeContainer">
        <form onSubmit={submitPayout}>
          <div className="row">
            <h5 className="mx-0 px-0 my-3">Funded Futures Family Account Information</h5>

            <div className="col-md-6  mx-0 px-0">
              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="fname_field"
                  className="form-control payout-customer-detail disabled-payout"
                  value={fname}
                  onChange={(e) => setFname(e.target.value)}
                  disabled
                  required
                  placeholder="Legal First Name"
                  onKeyPress={handleKeyPress}
                />
              </div>
              <div className="form-outline col mb-4">
                <input
                  type="email"
                  id="email_field"
                  className="form-control disabled-payout"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled
                  required
                  placeholder="Email"
                />
              </div>
              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="text_field"
                  className="form-control disabled-payout"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  disabled
                  required
                  placeholder="Funded Futures Family Account Name"
                  onKeyPress={handleKeyPress}
                />
              </div>
            </div>
            <div className="col-md-6 payout-second-col">
              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="fname_field"
                  className="form-control disabled-payout"
                  value={lname}
                  disabled
                  onChange={(e) => setLname(e.target.value)}
                  required
                  placeholder="Legal Last Name"
                  onKeyPress={handleKeyPress}
                />
              </div>
              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="fname_field"
                  className="form-control disabled-payout"
                  value={username}
                  disabled
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Funded Futures Family Username"
                  onKeyPress={handleKeyPress}
                />
              </div>
            </div>
          </div>

          <div className="row">
            {/* <h5 className='mx-0 px-0 my-3'>Payout Information</h5> */}
            <div className="col-md-6  mx-0 px-0">
              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="balance_field"
                  className="form-control disabled-payout"
                  value={balance}
                  disabled
                  onChange={(e) => setBalance(e.target.value)}
                  required
                  placeholder="Current Balance (usd)"
                />
              </div>
              {/* {payoutType == 'handleWise' && <div className="form-outline col mb-4">
                            <select className="form-select" value={currency} onChange={handleOptionChange}>
                                <option value="">Select Currency</option>
                                {options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>} */}
            </div>
            <div className="col-md-6  payout-second-col">
              <div className="form-outline col mb-4">
                <input
                  type="text"
                  id="amount_field"
                  className="form-control"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  required
                  placeholder="Payout Amount"
                />
              </div>
            </div>
          </div>

          {/* File upload */}
          {/* Upload Button and Preview */}
          {/* <div className='row my-2 '>
                    <hr />
                    <div className='col-md-12  pt-3 mx-0 px-0'>
                        <div>
                            <label htmlFor="file-upload" style={styles.uploadButton}>
                                Upload Files
                            </label>
                            <input
                                type="file"
                                id="file-upload"
                                multiple
                                accept="image/*,application/pdf,text/plain" // adjust as needed
                                style={{ display: 'none' }}
                                onChange={handleFileChange}
                            />

                            <div style={styles.previewContainer}>
                                {files.map((file, index) => (
                                    <div key={index} style={styles.previewItem}>
                                        {file.type.startsWith('image/') && (
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt={file.name}
                                                style={styles.imagePreview}
                                            />
                                        )}
                                        <span style={styles.fileName}>{file.name}</span>
                                        <button
                                            onClick={() => handleRemove(file)}
                                            style={styles.removeButton}
                                        >
                                            X
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <hr />
                </div> */}

          {/* WISE */}
          {payoutType == "handleWise" && (
            <div className="row">
              <h5 className="mx-0 px-0 my-3">Wise Information</h5>
              <div className="col-md-12  mx-0 px-0">
                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="wiseAccount_username"
                    className="form-control"
                    value={wiseUsername}
                    onChange={(e) => setWiseUsername(e.target.value)}
                    required
                    placeholder="Wise Account Username"
                    onKeyPress={handleKeyPress}
                  />
                </div>
              </div>
            </div>
          )}

          {/* WISE */}
          {payoutType == "handleRise" && (
            <div className="row">
              <h5 className="mx-0 px-0 my-3">Rise Information</h5>
              <div className="col-md-12  mx-0 px-0">
                <div className="form-outline col mb-4">
                  {/* <input
                                type="text"
                                id="riseAccount_username"
                                className="form-control"
                                value={riseUsername}
                                onChange={(e) => setRiseUsername(e.target.value)}
                                required
                                placeholder="Rise Account Username"
                            /> */}
                  <input
                    type="email"
                    id="riseAccount_email"
                    className="form-control"
                    value={riseEmail}
                    onChange={(e) => setRiseEmail(e.target.value)}
                    required
                    placeholder="Preferred Email"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ACH */}
          {payoutType == "handleAch" && (
            <div className="row">
              <h5 className="mx-0 px-0 my-3">ACH Information</h5>
              <div className="col-md-6  mx-0 px-0">
                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="ach_account_field"
                    className="form-control payout-customer-detail"
                    value={achAccountNumber}
                    onChange={(e) => setAchAccountNumber(e.target.value)}
                    required
                    placeholder="ACH account number"
                  />
                </div>

                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="text_field"
                    className="form-control"
                    value={achAccountName}
                    onChange={(e) => setAchAccountName(e.target.value)}
                    required
                    placeholder="ACH Legal Account Name"
                    onKeyPress={handleKeyPress}
                  />
                </div>
              </div>
              <div className="col-md-6 payout-second-col">
                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="rounting_number_field"
                    className="form-control"
                    value={achRoutingNumber}
                    onChange={(e) => setAchRoutingNumber(e.target.value)}
                    required
                    placeholder="ACH Routing Number"
                  />
                </div>
                <div className="form-outline col mb-4">
                  <textarea
                    id="fname_field"
                    className="form-control"
                    rows="3"
                    cols="50"
                    value={achDetails}
                    onChange={(e) => setAchDetails(e.target.value)}
                    required
                    placeholder="ACH details"
                    onKeyPress={handleKeyPress}
                  />
                </div>
              </div>
            </div>
          )}

          {/* WIRE */}
          {payoutType == "handleWire" && (
            <div className="row">
              <h5 className="mx-0 px-0 my-3">Wire Information</h5>
              <div className="col-md-6  mx-0 px-0">
                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="wire_account_field"
                    className="form-control payout-customer-detail"
                    value={wireAccountNumber}
                    onChange={(e) => setWireAccountNumber(e.target.value)}
                    required
                    placeholder="Wire account number"
                  />
                </div>

                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="text_field"
                    className="form-control"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    placeholder="Full Address"
                    onKeyPress={handleKeyPress}
                  />
                </div>
              </div>
              <div className="col-md-6 payout-second-col">
                <div className="form-outline col mb-4">
                  <input
                    type="text"
                    id="wire_rounting_number_field"
                    className="form-control"
                    value={wireRoutingNumber}
                    onChange={(e) => setWireRoutingNumber(e.target.value)}
                    required
                    placeholder="Wire Routing Number"
                  />
                </div>
                <div className="form-outline col mb-4">
                  <textarea
                    id="wireDetails_field"
                    className="form-control"
                    rows="3"
                    cols="50"
                    value={wireDetails}
                    onChange={(e) => setWireDetails(e.target.value)}
                    required
                    placeholder="Wire details"
                    onKeyPress={handleKeyPress}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="row">
            <h5 className="mx-0 px-0 my-3">Payout Information</h5>
            <div style={{ color: "white" }}>
              <p>For more information about payouts, please refer to our  <a href="https://intercom.help/funded-futures-family/en/articles/10115141-payout-policies-and-requirements" target="_blank">
                Payout Policies
              </a> Page.</p>
              
              
              {/* <p>
                Payout Requirements (please ensure you meet these criteria): 5 Winning Days: You must have 5 days with $200+ in profits. Days do not
                need to be consecutive.
              </p>

              <p>Payout Limit: The requested payout amount must not exceed 60% of your account balance.</p>

              <p>Consistency Rule: All trading days must comply with the 40% consistency rule based on total gains.</p>

              <p>Minimum Payout: $500 minimum.</p>
              <p>
                Important: Within 1-3 business days after submitting your form, you will receive an email requesting additional information to
                complete your payout setup. This will include submitting your W-9 or W-8 forms and completing KYC (Know Your Customer) verification &
                then your payout will be processed once approved!
              </p> */}
              {/* <strong>Note: Documents are required only for Bank Wire or ACH payouts. Missing documents will prevent payout approval.</strong> */}
            </div>
            <div className="d-flex my-3">
              <input className="form-check-input mx-0 px-0" type="checkbox" checked={isChecked} onChange={handleisChecked} id="flexCheckDefault" />
              <label className="mx-2" style={{ color: "#909090" }}>
                I have read and agree to the Terms and Conditions. (Required)
              </label>
            </div>
          </div>

          <div className="row">
            <button disabled={!isChecked} className="btn btn-primary payout-btn my-3 position-relative">
              Submit Payout {isLoading && <div className="btn-loading"></div>}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

const styles = {
  uploadButton: {
    padding: "8px 16px",
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  previewContainer: {
    display: "flex",
    flexWrap: "wrap",
    marginTop: "10px",
  },
  previewItem: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    margin: "5px",
    padding: "5px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    backgroundColor: "#f9f9f9",
  },
  imagePreview: {
    width: "50px",
    height: "50px",
    objectFit: "cover",
    marginRight: "10px",
  },
  fileName: {
    flex: 1,
  },
  removeButton: {
    marginLeft: "10px",
    padding: "2px 5px",
    backgroundColor: "red",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    cursor: "pointer",
  },
};

export default Form;
