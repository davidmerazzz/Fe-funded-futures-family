"use client";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CountryDropdown from "../Components/Form/Profile/CountryDropdown";
import PreferredPronoun from "../Components/Form/Profile/PreferredPronoun";
import AvatarUpload from "../Components/Form/Profile/AvatarUpload";
import "./style.css";
// import Sidebar from "../Components/Sidebar/Sidebar";
import Sidebar from "../Components/Sidebar/Sidebar";
import Image from "next/image";
import { getAccessToken, logOut } from "@/utils/auth";
import { useToast } from "../Components/Toast/ToastProvider";
import { handleKeyPress } from "@/utils/generic";

function Profile() {
  const router = useRouter();
  const toast = useToast()
  // const isMobile = useIsMobile();
  const [dob, setDob] = useState("");
  const [profileImg, setProfileImg] = useState("");
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [email, setEmail] = useState("");
  const [prePro, setPrePro] = useState(""); // preferrd Pronoun field
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postCode, setPostCode] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(true);
  const [sidebarCollapse, setSidebarCollapse] = useState(true);

  const getPersonalInfo = async () => {
    setLoading(true);

    axios
      .get(`${process.env.LOCAL_BASE_URI}/accounts/personal-info/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setLoading(false);
        let avatar = response?.data[0]?.profile_avatar ? response?.data[0]?.profile_avatar : "/assets/img/user-placeholder-image.jpg";
        const baseDomain = window.location.hostname;
        if (avatar === "/assets/img/user-placeholder-image.jpg") {
          avatar = { image: `https://${baseDomain}${avatar}` };
        }
        if (avatar?.image.split(":")[0] !== "https") {
          avatar.image = `https:${avatar?.image.split(":")[1]}`;
        }
        setProfileImg(avatar.image);
        setDob(response?.data[0]?.date_of_birth);
        setCity(response?.data[0]?.city);
        setSelectedCountry(response?.data[0]?.country);
        setStreet(response?.data[0]?.street_address);
        setState(response?.data[0]?.state);
        setPostCode(response?.data[0]?.postal_code);
        setPrePro(response?.data[0]?.preferred_pronoun);
        setPhone(response?.data[0]?.phone);
        setFname(response?.data[0]?.user.first_name);
        setLname(response?.data[0]?.user.last_name);
        setEmail(response?.data[0]?.user.email);
        // You can access the data from response.data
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
    // checkMobile();
  }, []);

  const handleCountryChange = (country) => {
    setSelectedCountry(country);
  };

  const handlePreferredPronoun = (pronoun) => {
    setPrePro(pronoun);
  };

  const handleImageUpload = (url) => {
    setProfileImg(url);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await axios
        .post(
          `${process.env.LOCAL_BASE_URI}/accounts/personal-info/`,
          {
            date_of_birth: dob,
            preferred_pronoun: prePro,
            postal_code: postCode,
            city,
            state,
            country: selectedCountry,
            street_address: street,
          },
          {
            headers: {
              Authorization: `Bearer ${getAccessToken()}`,
            },
          }
        )
        .then((response) => {
          toast.success("Your Personal Information is Updated");
        })
        .catch((error) => {
          if (error?.response?.status === 401) {
            logOut();
            router.push("/login");
          }
          toast.error("Please fill all the field");
        });
    } catch (error) {
      console.log(error);
    }
  };

  const handleMobileValue = () => {
    setIsMobile(!isMobile);
  };
  const checkMobile = async () => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const mobile =
      /android|avantgo|blackberry|bada\/|bb|blazer|compal|elaine|fennec|hiptop|iemobile|iphone|ipod|iris|kindle|lge|maemo|midp|mmp|mobile|netfront|opera m(ob|in)i|palm(os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.browser|up\.link|vodafone|wap|windows ce|xda|xiino/i.test(
        userAgent
      );
    if (!mobile) {
      setIsMobile(false);
    }
  };
  useEffect(() => {
    checkMobile();
  }, []);

  return (
    <div className="container-fluid profile-container mt-3">
      <div className="row">
        <div className="col-md-2 col-sm-12 dash-left">
          <div className="burger-menu" onClick={handleMobileValue}>
            <i className="fa-solid fa-bars"></i> Menu
          </div>

          {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} />}
        </div>
        <div className="col-md-10 col-sm-12 dash-right dash-right-profile justify-content-center d-flex">
          <div className="row d-flex justify-content mt-5">
            <div className="col-md-10 col-lg-10">
              <div className="img-upload">
                {!loading && <img src={profileImg?.image !== undefined ? profileImg?.image : profileImg} alt="avatar" />}
                <AvatarUpload onImageUpload={handleImageUpload} loading={loading} />
              </div>
              <div className="form-outline form-outline-profile col mb-4">
                <label style={{ color: "white" }}>First Name</label>
                <input type="text" id="fname_field" className="form-control" value={fname && fname} disabled={true}  onKeyPress={handleKeyPress} />
              </div>

              <div className="form-outline form-outline-profile col mb-4">
                <label style={{ color: "white" }}>Last Name</label>
                <input type="text" id="lname_field" className="form-control" value={lname && lname} disabled={true}  onKeyPress={handleKeyPress} />
              </div>

              <div className="form-outline form-outline-profile col mb-4">
                <label style={{ color: "white" }}>Email</label>
                <input type="text" id="email_field" className="form-control" value={email && email} disabled={true} />
              </div>

              <div className="form-outline form-outline-profile col mb-4">
                <label style={{ color: "white" }}>Phone Number</label>
                <input
                  type="text"
                  id="phone_field"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="Phone"
                />
              </div>

              <div className="form-outline form-outline-profile col mb-4" style={{ position: "relative" }}>
                <div className="row">
                  <div className="col-md-6 col-sm-12">
                    <label style={{ color: "white" }}>Date Of Birth</label>
                    <input
                      type="date"
                      id="dob_field"
                      className="form-control"
                      defaultValue={dob}
                      onChange={(e) => setDob(e.target.value)}
                      placeholder="Date of Birth"
                    />
                    <lable className="dob-value">{dob ? dob : "yy-mm-dd"}</lable>
                  </div>

                  <div className="col-md-6 col-sm-12 mobile-pronoun-box">
                    <label style={{ color: "white" }}>Preferred Pronoun</label>
                    <PreferredPronoun prePro={prePro} onChange={handlePreferredPronoun} />
                  </div>
                </div>
              </div>
              <hr />
              <h3 className="text-white">Address Details</h3>

              <div className="form-outline form-outline-profile col mb-4">
                <label style={{ color: "white" }}>Country Name</label>
                <CountryDropdown selectedCountry={selectedCountry} onChange={handleCountryChange} />
              </div>

              <div className="row mt-4">
                <div className="col-md-6">
                  <div className="form-outline form-outline-profile col">
                    <label style={{ color: "white" }}>Street</label>
                    <input
                      type="text"
                      id="street_field"
                      className="form-control"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      required
                      placeholder="Street"
                      onKeyPress={handleKeyPress}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-outline mobile-pronoun-box form-outline-profile col">
                    <label style={{ color: "white" }}>City</label>
                    <input
                      type="text"
                      id="city_field"
                      className="form-control"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      placeholder="City"
                      onKeyPress={handleKeyPress}
                    />
                  </div>
                </div>
              </div>

              <div className="row mt-4">
                <div className="col-md-6">
                  <div className="form-outline form-outline-profile col">
                    <label style={{ color: "white" }}>State</label>
                    <input
                      type="text"
                      id="state_field"
                      className="form-control"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      required
                      placeholder="State"
                      onKeyPress={handleKeyPress}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-outline mobile-pronoun-box form-outline-profile col">
                    <label style={{ color: "white" }}>Postal Code</label>
                    <input
                      type="text"
                      id="post_code_field"
                      className="form-control"
                      value={postCode}
                      onChange={(e) => setPostCode(e.target.value)}
                      required
                      placeholder="Postal Code"
                    />
                  </div>
                </div>
              </div>

              <button onClick={submitHandler} className="btn btn-primary btn-block mt-4 w-100">
                Update Profile
              </button>
            </div>
            {/* <div className="col-md-4 col-lg-4">

                            
                        </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
