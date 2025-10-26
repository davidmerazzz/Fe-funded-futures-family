"use client"
import React, { useEffect } from "react";
import { useRouter } from 'next/navigation';
import { getSession } from "next-auth/react";
import Plans from "./Components/Subscription/Plans";

const HomePage = () => {
  const router = useRouter();

  
  // useEffect(() => {
  //   router.push('/login');
  //   const checkSession = async () => {
  //     const session = await getSession();
  //     if (session == null) {
  //       router.push('/login');
  //     }
  //   }
  //   checkSession();
  // }, [router]);

  return <div className="flex items-center justify-center h-screen">
    <div className="home-image text-center mt-100" style={{ marginTop: '10em' }}>
      <h3>NextGen Traders</h3>
      <h1>CHOOSE YOUR ACCOUNT SIZE</h1>
      <p>NEXTGEN offers three different Trading Challenge acoount sizes so you can choose the option that best fits your goals. Lock in
        <br />now and keep this price untill you earn funding or for the lifetime of the Trading Challenge</p>
      <Plans />
    </div>
  </div>;
};

export default HomePage;