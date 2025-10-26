"use client"

import Sidebar from "@/app/Components/Sidebar/Sidebar";
import React, { useEffect } from 'react';
import { useState } from "react";

function Credentials() {


    const [isMobile, setIsMobile] = useState(true);
    const [isCollapsed, setIsCollapsed] = useState(false);


    useEffect(() => {
        defaultSidebarCollapse();
    }, [])



    const handleMobileValue = () => {
        setIsMobile(!isMobile)
    }

    const defaultSidebarCollapse = () => {
        setIsCollapsed(JSON.parse(localStorage.getItem('sidebarCollapsed')));
    }

    const handleIsCollapse = (newState) => {
        setIsCollapsed(newState);
    }

    const checkMobile = async () => {
        const userAgent = navigator.userAgent || navigator.vendor || window.opera;
        const mobile = /android|avantgo|blackberry|bada\/|bb|blazer|compal|elaine|fennec|hiptop|iemobile|iphone|ipod|iris|kindle|lge|maemo|midp|mmp|mobile|netfront|opera m(ob|in)i|palm(os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.browser|up\.link|vodafone|wap|windows ce|xda|xiino/i.test(userAgent);
        if (!mobile) {
            setIsMobile(false);
        }
    };
    useEffect(() => {
        checkMobile();
    }, [])

    return (
        <>
            <div className="billing-container credentials container-fluid">
                <div className="row">
                    {/* <div className="col-md-2 col-sm-12 dash-left"> */}
                    <div className={`${isCollapsed ? 'col-md-1' : 'col-md-3'} column col-sm-12 dash-left`}>
                        <div className='burger-menu' onClick={handleMobileValue}>
                            <i className="fa-solid fa-bars"></i> Menu
                        </div>
                        {!isMobile && <Sidebar onToggleSidebarValue={handleMobileValue} onToggleSidebarCollapseValue={handleIsCollapse} />}
                    </div>
                    {/* <div className="col-md-10 col-sm-12 dash-right"> */}
                    <div className={`${isCollapsed ? 'col-md-11' : 'col-md-9'} column col-sm-12 dash-right`}>
                        <div className="row">
                            <div className="content">
                                <div className="credential-title mt-5 p-4">
                                    <h3 className="text-white">Credentials Overview</h3>
                                    <div className="credential-content">
                                        <div className="mt-5" style={{ color: 'white' }}>
                                            Please find below the credentials needed for accessing various trading platforms:
                                            <ul>
                                                <li>Ninja Trader Credentials</li>
                                                <li>Tradovate Credentials</li>
                                                <li>Tradingview Credentials</li>
                                            </ul>
                                        </div>

                                        <div className="mt-5" style={{ color: 'white' }}>
                                            All logins for these platforms are the same as your Funded Futures Family (FFF) account login. You created this login in your dashboard, and it will grant you access to all associated platforms.
                                            <br />You can use the following mobile applications for trading:
                                            <ul>
                                                <li>Ninja Trader Credentials</li>
                                                <li>Tradovate Credentials</li>
                                                <li>Tradingview Credentials</li>
                                            </ul>
                                        </div>
                                        <div className="mt-5" style={{ color: 'white' }}>
                                            Additionally, you are allowed to utilize any copy trading features available within these apps or programs, provided the software supports it.
                                        </div>
                                        <div style={{ color: 'white' }}>
                                            If you have any questions or need further assistance, feel free to reach out!
                                        </div>
                                        <div>
                                            <a href="mailto:support@fundedfuturesfamily.com">support@fundedfuturesfamily.com</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div> {/* end billings */}

                    </div>
                </div>

            </div>
        </>
    )
}

export default Credentials