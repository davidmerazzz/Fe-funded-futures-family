"use client";

import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

const LineChart = ({ accountName = "", accountType = "", accountTypeValue = "", dynamicValue }) => {
  const router = useRouter();
  const [chartData, setChartData] = useState([]);
  const [chartHaveValue, setChartHaveValue] = useState(false);
  const [layout, setLayout] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const endDate = new Date();

  const getPreviousDates = (endDate, days) => {
    let dates = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(endDate);
      date.setDate(endDate.getDate() - i);
      const formattedDate =
        (date.getMonth() + 1).toString().padStart(2, "0") + "-" + date.getDate().toString().padStart(2, "0") + "-" + date.getFullYear().toString();
      dates.push(formattedDate);
    }
    return dates;
  };

  const getData = async () => {
    try {
      const response = await axios.post(
        `${process?.env?.LOCAL_BASE_URI}/tradovate/chart/`,
        {
          account_name: accountName,
        },
        {
          headers: {
            Authorization: `Bearer ${getAccessToken()}`,
          },
        }
      );

      setChartHaveValue(Object.values(response.data.details).some((value) => Boolean(value)));

      response.data.details[0].z = response?.data?.details[0]?.y;
      response.data.details[1].z = response?.data?.details[0]?.y;
      response.data.details[2].z = response?.data?.details[0]?.y;
      response.data.details[0].y = Array(6).fill(response?.data?.details[0]?.y[0]);

      setChartData(processData(response?.data?.details));
      updateLayout(accountTypeValue);
    } catch (error) {
      if (error?.response?.status === 401) {
        logOut();
        router.push("/login");
      }
      console.error(error);
      // toast.error(error?.response?.data?.error, {
      //     position: "top-center",
      //     duration: 5000
      // });
      // setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (accountName) {
      getData();
    }
  }, [accountName, dynamicValue]);

  const updateLayout = useCallback(
    (accType) => {
      setLayout({
        title: {
          text: accountName.includes("FFFUNDED") ? accType.split(" ")[0] + " Funded Account" : accType,
          font: {
            color: "#fff",
            size: 18,
            weight: "bold",
          },
          x: 0.05,
          xanchor: "left",
          y: 0.95,
        },
        dragmode: false,
        xaxis: {
          title: {
            text: "TRADING DAYS",
            font: {
              color: "#ffffff",
              size: 14,
            },
            standoff: 10,
          },
          color: "#ffffff",
          showgrid: false,
          tickvals: [0, 1, 2, 3, 4, 5],
          range: [-0.5, 5.5],
        },
        yaxis: {
          title: {
            text: "",
            font: {
              color: "#ffffff",
              size: 14,
            },
          },
          color: "#ffffff",
          gridcolor: "#2a2d37",
        },
        legend: {
          orientation: "h",
          y: 1.1,
          x: 0.5,
          xanchor: "center",
          font: {
            color: "#ffffff",
          },
        },
        plot_bgcolor: "#1c2026",
        paper_bgcolor: "#1c2026",
        font: {
          color: "#ffffff",
        },
        margin: {
          l: 100,
          r: 50,
          t: 80,
          b: 80,
        },
        datarevision: new Date().getTime(),
      });
    },
    [accountType, accountTypeValue, accountName]
  );

  const config = {
    displayModeBar: false,
    staticPlot: false,
    responsive: true,
  };

  const formatNumber = (value) => {
    if (value >= 1e6) {
      return (value / 1e6).toFixed(2) + "M";
    } else if (value >= 1e3) {
      return (value / 1e3).toFixed(2) + "k";
    }
    if (value) {
      return value.toString();
    }
  };

  const processData = (data) => {
    let lowestBalance = Infinity;

    data.forEach((item) => {
      if (item.name === "Balances") {
        item.y.forEach((value) => {
          if (value < lowestBalance) {
            lowestBalance = value;
          }
        });
      }
      item.dates = getPreviousDates(endDate, item.x.length);
    });

    return data
      .filter((item) => !(accountName.includes("FFFUNDED") && item?.name === "Profit Target"))
      .map((item) => {
        let line = { dash: "solid", color: "#ffffff" };
        let hovertemplate = `<b>Days:</b> %{x}<br><b>Value:</b> %{y}<br><b>Date:</b> %{customdata.date}<extra></extra>`;

        if (item?.name === "Profit Target") {
          line = { dash: "dash", color: "#00ff00" };
          hovertemplate = `<b>Days:</b> %{x}<br><b>Profit Target:</b> %{y}<extra></extra>`;
          const fixedYValue = item?.y[0];
          item.y = item?.y.map(() => fixedYValue);
        } else if (item?.name === "Maximum loss limit") {
          line = { dash: "dash", color: "red" };
          hovertemplate = `<b>Days:</b> %{x}<br><b>Maximum Loss Limit:</b> %{y}<br><b>Date:</b> %{customdata.date}<extra></extra>`;
        } else if (item?.name === "Balances") {
          line = { dash: "solid", color: "#ffffff" };
          hovertemplate = accountName.includes("FFFUNDED")
            ? `<b>Days:</b> %{x}<br><b>Balance:</b> %{y}<br><b>Date:</b> %{customdata.date}<extra></extra>`
            : `<b>Days:</b> %{x}<br><b>Profit Target:</b> %{customdata.z}<br><b>Balance:</b> %{y}<br><b>Date:</b> %{customdata.date}<extra></extra>`;
        }

        const customdata =
          item?.date &&
          item?.date.map((date, index) => ({
            date,
            z: formatNumber(item?.z[index]),
          }));
        return { ...item, line, hovertemplate, customdata };
      });
  };

  return (
    <>
      {chartHaveValue && (
        <div>
          {loading && (
            <div className="loader" style={{ color: "white" }}>
              Loading...
            </div>
          )}
          {error && <div className="error-message">{error}</div>}
          {!loading && !error && chartData.length > 0 && layout && (
            <div className="plotly-container position-relative" style={{ borderRadius: "15px", boxShadow: "10px 10px 10px #15181d" }}>
              <div className="chart-container">
                <Plot data={chartData} layout={layout} config={config} className="chart-plotly" style={{ borderRadius: "15px" }} />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default LineChart;
