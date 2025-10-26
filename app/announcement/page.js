"use client"

import Sidebar from "@/app/Components/Sidebar/Sidebar";
import React, { useEffect } from 'react';
import { useState } from "react";
import Image from 'next/image';
// import './announcement.module.css';

function Announcement() {

    const [isMobile, setIsMobile] = useState(true);
    const [isCollapsed, setIsCollapsed] = useState(false);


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
            <div className="announcement-container container-fluid mt-3">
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
                                <div className="announcement-title announcement-box">
                                    <h3 className="text-center">
                                        <Image width={0} height={0} className="card-bg" sizes="100vw"
                                            style={{ width: '10%', height: '10%' }}
                                            src="/assets/img/hand-with-loudspeaker-megaphone-with-lightnings.png" alt="announcement"
                                        />
                                        ANNOUNCEMENT
                                        <Image width={0} height={0} className="card-bg" sizes="100vw"
                                            style={{ width: '10%', height: '10%', transform: 'rotateY(180deg)' }}
                                            src="/assets/img/hand-with-loudspeaker-megaphone-with-lightnings.png" alt="announcement"
                                        />
                                    </h3>
                                    <div className="m-2 p-2 text-center"><i className="fa-solid fa-bullhorn"></i>
                                        <span className="p-2"> Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry is standard dummy text ever since the 1500s.  </span>
                                    </div>

                                    <div className="m-2 p-2 text-center"><i className="fa-solid fa-bullhorn"></i>
                                        <span className="p-2">It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout</span>
                                    </div>

                                    <div className="m-2 p-2 text-center"><i className="fa-solid fa-bullhorn"></i>
                                        <span className="p-2">There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form, by injected humour.</span>
                                    </div>
                                    <div className="m-2 p-2 text-center"><i className="fa-solid fa-bullhorn"></i>
                                        <span className="p-2">Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of classical Latin literature from 45 BC, making it over 2000 years old.</span>
                                    </div>
                                </div>
                            </div>
                        </div> {/* end announcement */}

                    </div>
                </div>

            </div>
        </>
    )
}




export default Announcement