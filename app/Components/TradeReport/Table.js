import React, { useEffect } from 'react'

function Table({ isPractice, tableData=[] }) {

    // console.log(tableData);

    const convertToDate = (dateString) => {
        // Convert the date string to a Date object
        const date = new Date(dateString);

        // Extract the day and month
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'short' });

        // Format the date as '08 May'
        const formattedDate = `${day.toString().padStart(2, '0')} ${month}`;

        return formattedDate;
    }

    return (
        <>
            <div className='container account-table-container table-row' style={{ position: 'relative' }}>
                {tableData.length == 0 && <div className='trading-days-overlay'>
                    <div className='trading-days-overlay-text' style={{ color: 'white', fontWeight: 'bold' }}>Start trading in your platform! Once you have completed your first trade, your trade report will update here. </div>
                </div>}
                <table width="100%">
                    <thead>
                        <tr className='top-row'>
                            {/* <th>Daily<br/> Journal</th> */}
                            <th>Date</th>
                            <th>Net P&L</th>
                            <th>P&L High</th>
                            <th>P&L Low</th>
                            <th>Total<br /> Contracts</th>
                            <th>Total<br /> Fees +<br /> Comm.</th>
                            <th>Total<br /> Trades</th>
                            <th>Avg.<br /> Winning<br /> Trade</th>
                            <th>Avg. <br />Losing <br />Trade</th>
                            <th>Winning <br />Trade %</th>
                            <th>Max. Consec. <br />W/L Trades</th>
                            <th>Avg. W/L <br />Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className='top-row'>
                            {/* <td></td> */}
                            <td><strong>Average</strong></td>
                            <td>{tableData[0]?.average?.Total_Realized_PNL}</td>
                            <td>{tableData[0]?.average?.high}</td>
                            <td>{tableData[0]?.average?.low}</td>
                            <td>{tableData[0]?.average?.total_contracts}</td>
                            <td>{tableData[0]?.average?.total_fees_and_comission}</td>
                            <td>{tableData[0]?.average?.total_trades}</td>
                            <td>{tableData[0]?.average?.avg_winning_trade}</td>
                            <td>{tableData[0]?.average?.avg_losing_trade}</td>
                            <td>{tableData[0]?.average?.winning_trades_percentage}</td>
                            <td>
                                {tableData[0]?.average?.max_consecutive_profit_trade}/
                                {tableData[0]?.average?.max_consecutive_loss_trade}
                            </td>
                            <td>{tableData[0]?.average?.avg_duration_of_winning_trade}<br />{tableData[0]?.average?.avg_duration_of_losing_trade}</td>
                        </tr>

                        {tableData[0]?.data.map((item, index) => (
                            <tr key={index}>
                                <td>{convertToDate(item?.date)}</td>
                                <td>{item?.Total_Realized_PNL}</td>
                                <td>{item?.high}</td>
                                <td>{item?.low}</td>
                                <td>{item?.total_contracts}</td>
                                <td>{item?.total_fees_and_comission}</td>
                                <td>{item?.total_trades}</td>

                                <td>{item?.avg_winning_trade.toFixed(2)}</td>
                                <td>{item?.avg_losing_trade.toFixed(2)}</td>
                                <td>{item?.winning_trades_percentage.toFixed(2)}</td>
                                <td>{item?.max_consecutive_profit_trade}/{item?.max_consecutive_loss_trade}</td>
                                <td>{item?.avg_duration_of_winning_trade}<br />{item?.avg_duration_of_losing_trade}</td>
                            </tr>
                        ))}

                    </tbody>
                </table>
            </div>
        </>
    )
}

export default Table
