"use client";
import React, { createContext, useContext } from "react";
import toast, { Toaster } from "react-hot-toast";

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const baseStyle = {
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "500",
    padding: "16px 20px",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
    maxWidth: "450px",
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  };

  const contextValue = {
    success: (message, options = {}) =>
      toast.success(message, {
        duration: 5000,
        style: {
          ...baseStyle,
        },
        ...options,
      }),

    error: (message, options = {}) => {
      if (typeof message !== "string") return;
      toast.error(message, {
        duration: 6000,
        style: {
          ...baseStyle,
        },
        ...options,
      });
    },

    info: (message, options = {}) =>
      toast(message, {
        duration: 4000,
        style: {
          ...baseStyle,
        },
        ...options,
      }),

    warning: (message, options = {}) =>
      toast(message, {
        duration: 5000,
        style: {
          ...baseStyle,
        },
        ...options,
      }),

    custom: (component, options = {}) =>
      toast.custom(component, { duration: 5000, ...options }),
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={12}
        toastOptions={{
          duration: 5000,
          style: baseStyle,
        }}
      />
    </ToastContext.Provider>
  );
};
