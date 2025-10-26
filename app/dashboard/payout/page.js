"use client"
import React, { useState, useEffect } from 'react';
import Sidebar from "../../Components/Sidebar/Sidebar";
import Form from '@/app/Components/Payout/Form';
import Image from 'next/image';

function Payout() {

  const [payoutType, setPayoutType] = useState("")
  const [isMobile, setIsMobile] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleWise = () => {
    setPayoutType('handleWise');
  }

  const handleWire = () => {
    setPayoutType('handleWire');
  }
  const handleRise = () => {
    setPayoutType('handleRise');
  }
  const handleAch = () => {
    setPayoutType('handleAch');
  }

  const removePayoutType = () => {
    setPayoutType("");
  }

  const handleMobileValue = () => {
    setIsMobile(!isMobile)
  }

  const checkMobile = async () => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const mobile = /android|avantgo|blackberry|bada\/|bb|blazer|compal|elaine|fennec|hiptop|iemobile|iphone|ipod|iris|kindle|lge|maemo|midp|mmp|mobile|netfront|opera m(ob|in)i|palm(os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.browser|up\.link|vodafone|wap|windows ce|xda|xiino/i.test(userAgent);
    if (!mobile) {
      setIsMobile(false);
    }
  };

  const defaultSidebarCollapse = () => {
    setIsCollapsed(JSON.parse(localStorage.getItem('sidebarCollapsed')));
  }

  const handleIsCollapse = (newState) => {
    setIsCollapsed(newState);
  }


  useEffect(() => {
    checkMobile();
    defaultSidebarCollapse();
  }, [])

  return (
    <>
      <div className="container profile-container mt-3">
        <div className="row">
          {/* <div className="col-md-2 col-sm-12 dash-left"> */}
          <div className={`${isCollapsed ? 'col-md-1' : 'col-md-3'} column col-sm-12 dash-left`}>
            <div className='burger-menu' onClick={handleMobileValue}>
              <i className="fa-solid fa-bars"></i> Menu
            </div>
            {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} onToggleSidebarCollapseValue={handleIsCollapse} />}
          </div>
          {/* <div className="col-md-8 col-sm-12 col-md-offset-2 payout-banner-container col-sm-offset-0 dash-right justify-content-center mt-5"> */}
          <div className={`${isCollapsed ? 'col-md-11' : 'col-md-9'} column col-sm-12 dash-right  payout-banner-container justify-content-center mt-`}>
            <h3 className='title mt-3'>Payout Request</h3>

            {!payoutType && <div className='payout-banner'>


              {/* <div onClick={handleWire} style={{ cursor: 'pointer' }} >
                <div className='payout-method wire'>Wire</div>
              </div>
              <div onClick={handleWise} style={{ cursor: 'pointer' }}>
                <div className='payout-method wise'>Wise</div>
              </div> */}
              {/* <div onClick={handleRise} style={{ cursor: 'pointer' }}>
                <div className='payout-method wise'>Rise</div>
              </div> */}
              {/* <div onClick={handleAch} style={{ cursor: 'pointer' }}>
                <div className='payout-method wise'>ACH</div>
              </div> */}

            </div>}
            

            <div className='mt-4 mx-3'>
              {payoutType && <div className='mb-3' onClick={removePayoutType}>
                <a href="#"><i className="fa-solid fa-arrow-left"></i> Back to Main option</a>
              </div>}
              {/* {payoutType && <Form payoutType={payoutType} />} */}
              <Form payoutType={'handleRise'} />
            </div>
          </div>
        </div>
      </div>
    </>

  )
}

export default Payout;
