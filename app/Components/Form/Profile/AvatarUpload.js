"use client";

import { getAccessToken } from "@/utils/auth";
import { useState } from "react";

function AvatarUpload({ onImageUpload }) {
  const [fileInput, setFileInput] = useState(null);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    setFileInput(selectedFile);

    // Validation for file size (less than 10MB)
    const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSizeInBytes) {
      console.error("File size should be less than 10MB.");
      alert("File size should be less than 10MB.");
      return;
    }

    // Validation for file type (only images)
    const validImageTypes = ["image/jpeg", "image/png", "image/gif"];
    if (!validImageTypes.includes(selectedFile.type)) {
      console.error("Only image files (JPEG, PNG, GIF) are allowed.");
      alert("Only image files (JPEG, PNG, GIF) are allowed.");
      return;
    }

    if (!selectedFile) {
      console.error("Please select an image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);

    for (let [key, value] of formData.entries()) {
      // console.log(key, value);
    }

    const requestOptions = {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getAccessToken()}`,
      },
      body: formData,
      redirect: "follow",
    };

    try {
      const response = await fetch(`${process.env.LOCAL_BASE_URI}/accounts/profile-avatar/`, requestOptions);
      const result = await response.json();

      if (!response.ok) {
        console.error("Upload failed:", result);
        return;
      }

      const imageUrl = result.image;

      // Pass the image URL to the parent component
      onImageUpload(imageUrl);
    } catch (error) {
      console.error("Error uploading the image:", error);
    }
  };

  return (
    <div className="upload-avatar">
      <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
      <button
        style={{ fontSize: "23px", color: "black", border: "none", background: "transparent" }}
        onClick={() => document.querySelector('input[type="file"]').click()}
      >
        <i className="fa-solid fa-camera-retro"></i>
      </button>
    </div>
  );
}

export default AvatarUpload;
