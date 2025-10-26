"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";

const PaymentHistory = () => {
  const router = useRouter();
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const getInvoices = async () => {
    setIsLoading(true);

    axios
      .get(`${process?.env?.LOCAL_BASE_URI}/subscription/invoices/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setIsLoading(false);
        setInvoices(response?.data?.details);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        setIsLoading(false);
        console.log(error);
      });
  };
  useEffect(() => {
    getInvoices();
  }, []);

  const formatDateTime = (dateString) => {
    const year = dateString?.substring(0, 4);
    const month = dateString?.substring(4, 6);
    const day = dateString?.substring(6, 8);
    const hours = dateString?.substring(8, 10);
    const minutes = dateString?.substring(10, 12);
    const seconds = dateString?.substring(12, 14);

    // Format the date as "YYYY-MM-DD HH:MM:SS"
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  return (
    <div>
      <div className="billing-title mt-4">
        <h3>Payment History</h3>
      </div>
      <div className=" my-3  billing-container scrollable-table">
        <table className="table table-hover">
          <thead>
            <tr>
              <th className="table-dark">Transaction Date</th>
              {/* <th className="table-dark">Type</th> */}

              <th className="table-dark">Payment Amount</th>
              <th className="table-dark">Payment Method</th>
              <th className="table-dark">Payment Status</th>
            </tr>
          </thead>
          {!isLoading &&
            invoices?.map((invoice, index) => (
              <tbody key={invoice?.id}>
                <tr>
                  <td style={{ backgroundColor: "#E6F0FE", color: "black" }}>
                    {new Date(invoice?.transaction_date).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
                  </td>
                  {/* <td style={{backgroundColor: '#E6F0FE', color: 'black'}}>{invoice.type}</td> */}
                  <td style={{ backgroundColor: "#E6F0FE", color: "black" }}>{invoice?.amount_paid}</td>
                  <td style={{ backgroundColor: "#E6F0FE", color: "black" }}>{invoice?.card_band}</td>
                  <td style={{ backgroundColor: "#E6F0FE", color: "black" }}>{invoice?.status}</td>
                </tr>
              </tbody>
            ))}
          {!isLoading && invoices.length === 0 && (
            <tbody>
              <tr>
                <td colSpan={4} className="text-center py-4 text-muted">
                  No payment history available.
                </td>
              </tr>
            </tbody>
          )}
          {isLoading && (
            <tbody>
              <tr>
                <td colSpan={4} className="text-center py-4">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="40" height="40">
                    <radialGradient id="a9" cx=".66" fx=".66" cy=".3125" fy=".3125" gradientTransform="scale(1.5)">
                      <stop offset="0" stopColor="#DD90FF"></stop>
                      <stop offset=".3" stopColor="#DD90FF" stopOpacity=".9"></stop>
                      <stop offset=".6" stopColor="#DD90FF" stopOpacity=".6"></stop>
                      <stop offset=".8" stopColor="#DD90FF" stopOpacity=".3"></stop>
                      <stop offset="1" stopColor="#DD90FF" stopOpacity="0"></stop>
                    </radialGradient>
                    <circle
                      transformOrigin="center"
                      fill="none"
                      stroke="url(#a9)"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray="200 1000"
                      strokeDashoffset="0"
                      cx="100"
                      cy="100"
                      r="70"
                    >
                      <animateTransform
                        type="rotate"
                        attributeName="transform"
                        calcMode="spline"
                        dur="2.4"
                        values="360;0"
                        keyTimes="0;1"
                        keySplines="0 0 1 1"
                        repeatCount="indefinite"
                      ></animateTransform>
                    </circle>
                    <circle
                      transformOrigin="center"
                      fill="none"
                      opacity=".2"
                      stroke="#DD90FF"
                      strokeWidth="14"
                      strokeLinecap="round"
                      cx="100"
                      cy="100"
                      r="70"
                    ></circle>
                  </svg>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
};

export default PaymentHistory;
