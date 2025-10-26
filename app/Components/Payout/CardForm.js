import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";
import { handleKeyPress } from "@/utils/generic";

function CardForm({ handleCardPopup }) {
  const router = useRouter();
  const [caNum, setCaNum] = useState("");
  const [caName, setCaName] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [cvv, setCvv] = useState("");

  const handleAddCardSubmit = async () => {
    try {
      await axios
        .post(
          `${process.env.LOCAL_BASE_URI}/subscription/card/`,
          {
            card_number: caNum,
            card_holder_name: caName,
            expiration_date: month + "-" + year,
            cvv,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          toast.success("Card have been added!", {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            theme: "colored",
          });
          handleAddCardCancel();
        })
        .catch((error) => {
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          toast.error(error.response.data.card_number[0], {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            theme: "colored",
          });
          toast.error(error.response.data.error, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            theme: "colored",
          });
        });
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddCardCancel = () => {
    handleCardPopup(false);
  };

  return (
    <div className="add-card-popup container col-md-6">
      <ToastContainer />
      <h5 className="my-3">Add New Card</h5>
      <div className="row">
        {/* <div className='col-md-6'> */}
        <div className="row">
          <div className="col-md-6">
            <div className="form-outline col mb-4">
              <input
                type="text"
                id="caNum_field"
                className="form-control"
                value={caNum}
                onChange={(e) => setCaNum(e.target.value)}
                required
                placeholder="Card Number"
              />
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-md-6">
            <div className="form-outline col mb-4">
              <input
                type="text"
                id="caName_field"
                className="form-control"
                value={caName}
                onChange={(e) => setCaName(e.target.value)}
                required
                placeholder="Card Holder Name"
                onKeyPress={handleKeyPress}
              />
            </div>
          </div>
        </div>
        {/* </div> */}

        <div className="row">
          <div className="col-md-6 d-flex gap-3">
            <div className="form-outline col-md-4 mb-4">
              <input
                type="number"
                id="month_field"
                className="form-control"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                required
                placeholder="Month"
              />
            </div>
            <div className="form-outline col-md-4 mb-4">
              <input
                type="number"
                id="year_field"
                className="form-control"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
                placeholder="Year"
              />
            </div>
            <div className="form-outline col-md-3 mb-4">
              <input
                type="number"
                id="cvv_field"
                className="form-control"
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                required
                placeholder="Cvv"
              />
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-6">
            <div className="d-flex">
              <div className="form-outline col-md-4 mb-4">
                <button onClick={handleAddCardSubmit} className="btn btn-primary">
                  Add New Card
                </button>
              </div>
              <div className="form-outline col mb-4">
                <button onClick={handleAddCardCancel} className="btn btn-primary">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CardForm;
