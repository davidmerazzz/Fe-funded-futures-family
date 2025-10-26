import CryptoJS from "crypto-js";
export const FFF_USER_OBJ = "fff-user";
const SECRET_KEY = "code-by-ash";

export function checkLoggedStatus() {
  if (typeof window !== "undefined" && localStorage.getItem(FFF_USER_OBJ)) {
    return true;
  } else {
    return false;
  }
}

export function logOut() {
  localStorage.clear();
}

export function setUserInfoObj(data) {
  const ciphertext = CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
  localStorage.setItem(FFF_USER_OBJ, ciphertext);
}

// getter item

export function getUserInfoObj(prop = null) {
  if (typeof window !== "undefined") {
    const ciphertext = localStorage.getItem(FFF_USER_OBJ);
    if (ciphertext) {
      const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
      const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      if (prop) {
        return decryptedData[prop];
      } else {
        return decryptedData;
      }
    }
  }
}

export function getTradovateId() {
  if (typeof window !== "undefined") {
    return getUserInfoObj("tradovate_user_id");
  }
}
export function getCustomerUsername() {
  if (typeof window !== "undefined") {
    return getUserInfoObj("username");
  }
}
export function getCustomerEmail() {
  if (typeof window !== "undefined") {
    return getUserInfoObj("email");
  }
}
export function getRefreshToken() {
  if (typeof window !== "undefined") {
    return getUserInfoObj("refresh");
  }
}
export function getAccessToken() {
  if (typeof window !== "undefined") {
    return getUserInfoObj("access");
  }
}
export function getIsPhoneVerified() {
  if (typeof window !== "undefined") {
    return getUserInfoObj("is_phone_verified");
  }
}

export function setAuthToken(data = {}) {
  setUserInfoObj(data);
}

const getCookieValues = (name) => {
  if (typeof window !== "undefined") {
    const value = `; ${window.document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
  }
};
const affiliatlyCookieValues = getCookieValues("affiliatly_v3");
export const affiliatly_data = {
  id_user: affiliatlyCookieValues ? cookieArray[1]?.split("=")[1] || "" : "",
  id_hash: affiliatlyCookieValues ? cookieArray[0]?.split("=")[1] || "" : "",
  aff_uid: affiliatlyCookieValues ? cookieArray[2]?.split("=")[1] || "" : "",
};
export function getAffiliatlyData() {
  return affiliatly_data;
}
