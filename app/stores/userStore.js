// userStore.js

import { create } from "zustand";

export const useUserStore = create((set) => ({
  // userInfo: null,
  phoneVerified: false,
  addFundedPopup: false,
  globalAccountInfo: null,
  fundedAccountAmount: 0,
  paymentStatus: "no",
  amountAfterAppliedCoupon: 50,
  planId: ["", {}],
  selectedOrFirstAccount: null,
  setSelectedOrFirstAccount: (selectedOrFirstAccount) => set({ selectedOrFirstAccount }),
  refreshAccounts: false,
  setRefreshAccounts: (refreshAccounts) => set({ refreshAccounts }),
  userCards: null,
  setUserCards: (userCards) => set({ userCards }),
  setUserInfo: (userInfo) => set({ userInfo }),
  setCouponAmountAfterApply: (amountAfterAppliedCoupon) => set({ amountAfterAppliedCoupon }),
  setWorthyPaymentFailed: (paymentStatus) => set({ paymentStatus }),
  setPhoneVerified: (newValue) => set({ phoneVerified: newValue }),
  setPlanId: (id) => set({ planId: id }),
  setCoupon: (coupon) => set({ coupon }),
  setAddFundedPopup: (fundedPopupStatus) => set({ fundedPopupStatus }),

  is_funded_account_assigned: false,
  funded_account_created: false,
  setIs_funded_account_assigned: (isFundedAssisgned) => set({ is_funded_account_assigned: isFundedAssisgned }),
  setFunded_account_created: (isFundedAccountCreated) => set({ funded_account_created: isFundedAccountCreated }),
  fundedModal: false,
  liveModal: false,
  isLiveEligible: false,
  isDataFeePaid: false,
  setIsDataFeePaid: (isDataFeePaid) => set({ isDataFeePaid: isDataFeePaid }),
  setIsLiveEligible: (isLiveEligible) => set({ isLiveEligible }),
  setFundedModal: (fundedModal) => set({ fundedModal: fundedModal }),
  setLiveModal: (liveModal) => set({ liveModal: liveModal }),

  /** send String Value*/
  // import { useUserStore } from '@/app/userStore';
  // const setGlobalAccountInfo = useUserStore((state) => state.setGlobalAccountInfo);
  // setGlobalAccountInfo('account_name');
  /** Recieve String Value*/
  // import { useUserStore } from '@/app/userStore';
  // const globalAccountInfo = useUserStore((state) => state.globalAccountInfo);
  // console.log(globalAccountInfo);
  /** Store String Value*/
  setGlobalAccountName: (accountName) => set({ globalAccountName: accountName }),
  setGlobalAccountInfo: (accountInfo) => set({ globalAccountInfo: accountInfo }),

  setPayoutStatus: (isPayout) => set({ payoutStatus: isPayout }),
  setProfit: (profit) => set({ profit: profit }),
}));
