"use client";
import React, { useEffect, useState } from "react";
import Select from "react-select";
import axios from "axios";
import { getAccessToken, logOut } from "@/utils/auth";
import { useRouter } from "next/navigation";

const CardsList = ({ onChange, selectedCard }) => {
  const [cards, setCards] = useState([]);
  let index = 0;

  const router = useRouter();
  const getCards = async () => {
    axios
      .get(`${process.env.LOCAL_BASE_URI}/subscription/cards/`, {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      })
      .then((response) => {
        setCards(response.data.details);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          logOut();
          router.push("/login");
        }
        console.log(error);
      });
  };

  useEffect(() => {
    getCards();
  }, []);

  if (selectedCard) {
    index = cards.findIndex((option) => option.id === selectedCard);
  }

  const handleChange = (selectedOption) => {
    onChange(selectedOption.value);
  };

  return <Select value={cards[index]} options={cards} onChange={handleChange} placeholder="Select Option" />;
};

export default CardsList;
