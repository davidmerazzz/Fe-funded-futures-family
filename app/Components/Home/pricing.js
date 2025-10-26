"use client";
import React, { useEffect, useState } from 'react'
import "./styles.css";
import Link from "next/link";
import { usePathname } from 'next/navigation';

function Pricing() {

    const path = usePathname();
    const [isDashboard, setIsDashboard] = useState(false);

    useEffect(() => {
        if (path.includes("dashboard")) {
            setIsDashboard(true);
        } else {
            setIsDashboard(false);
        }
    }, [path]); // Run this effect whenever router changes

    return (
        <>
            <div className='container mx-auto'>
                <div className='row mt-5 mx-auto-price'>

                    <div className='col-md-2 price-container-right'>
                        <div className='price table-rows'>
                            Monthly Price
                        </div>
                        <div className='profit table-rows'>Profit Target</div>
                        <div className='size table-rows'>Maximum Position Size</div>
                        <div className='limit table-rows'>Maximum Loss Limit</div>
                    </div>

                    <div className='col-md-2 popular price-container mx-2'>
                        <div className='price table-rows odd'>
                            <div>$50K</div>
                            <div className='text-bold-10'><u>BUYING POWER</u></div>
                            <div className='relative'>
                                <span className='bold'>$49/mo </span>
                                <span className='text-16 absolute currency'>USD</span>
                            </div>
                        </div>
                        <div className='profit table-rows even'>$3000</div>
                        <div className='size table-rows odd'>5 Contracts</div>
                        <div className='limit table-rows even'>$2000</div>
                        <div className='button p-4 text-center odd'>

                            <button className="btn btn-success price-btn" type='button'>
                                {!isDashboard ?
                                    <Link href="/register">
                                        SELECT
                                    </Link>
                                    : <Link href="/payment/pricing/49">
                                        SELECT
                                    </Link>}
                            </button>
                        </div>
                    </div>

                    <div className='col-md-2 price-container mx-2'>
                        <div className='price table-rows odd'>
                            <div>$100K</div>
                            <div className='text-bold-10'><u>BUYING POWER</u></div>
                            <div className='relative'>
                                <span className='bold'>$99/mo </span>
                                <span className='text-16 absolute currency'>USD</span>
                            </div>
                        </div>
                        <div className='profit table-rows even'>$6000</div>
                        <div className='size table-rows odd'>10 Contracts</div>
                        <div className='limit table-rows even'>$3000</div>
                        <div className='button p-4 text-center odd'>
                            <button className="btn btn-success price-btn" type='button'>
                                {!isDashboard ?
                                    <Link href="/register">
                                        SELECT
                                    </Link>
                                    : <Link href="/payment/pricing/99">
                                        SELECT
                                    </Link>}
                            </button>
                        </div>
                    </div>

                    <div className='col-md-2 price-container mx-2'>
                        <div className='price table-rows odd'>
                            <div>$150K</div>
                            <div className='text-bold-10'><u>BUYING POWER</u></div>
                            <div className='relative'>
                                <span className='bold'>$149/mo </span>
                                <span className='text-16 absolute currency'>USD</span>
                            </div>
                        </div>
                        <div className='profit table-rows even'>$9000</div>
                        <div className='size table-rows odd'>15 Contracts</div>
                        <div className='limit table-rows even'>$4,500</div>
                        <div className='button p-4 text-center odd'>
                            <button className="btn btn-success price-btn" type='button'>
                                {!isDashboard ?
                                    <Link href="/register">
                                        SELECT
                                    </Link>
                                    : <Link href="/payment/pricing/149">
                                        SELECT
                                    </Link>}
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </>
    )
}

export default Pricing