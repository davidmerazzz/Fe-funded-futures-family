// components/Tooltip.js
import React from "react";

const Tooltip = ({ text, children }) => {
  return (
    <div className="tooltip-container">
      {children}
      <span className="tooltip-text">{text}</span>
      <style jsx>{`
        .tooltip-container {
          position: relative; /* Ensures tooltip is positioned relative to this block */
          display: inline-block;
          cursor: pointer;
        }
        .tooltip-text {
          visibility: hidden;
          width: 150px;
          background-color: black;
          color: #fff;
          text-align: center;
          padding: 5px;
          border-radius: 4px;

          position: absolute;
          top: -40px; /* Adjusts tooltip above the block */
          left: 50%;
          transform: translateX(72%);
          opacity: 0;
          transition: opacity 0.3s, top 0.3s; /* Smooth transition for tooltip movement */
          z-index: 1000;
        }
        .tooltip-container:hover .tooltip-text {
          visibility: visible;
          opacity: 1;
          top: -50px; /* Moves tooltip up slightly when visible */
        }
      `}</style>
    </div>
  );
};

export default Tooltip;
