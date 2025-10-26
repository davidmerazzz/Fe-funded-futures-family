"use client"
const ProgressBar = ({ value=null, winningDays=null, max=null, endDays=null }) => {
  // Calculate the percentage fill
  let percentage;
  if(value!==null && max!==null){
    percentage = value > 0 && value !== undefined ? (value / max) * 100 : 0;
    if(value>max){
      percentage = 100;
    }
  }
  if(winningDays!==null && endDays!==null){
    percentage = (Number(winningDays)/endDays)*100;
  }

  return (
    <div className="progress-bar-top-container">
      <div className="progress-bar-container">
        <div
          className="progress-bar-fill"
          style={{ width: `${percentage}%` }}
        >
        </div>
      </div>
      <div className="value-show mt-2" >
        {/* {console.log('value='+value, 'max='+max, 'endDays='+endDays, 'winningDays='+winningDays)} */}
        {(max !== null && endDays===null) && <span>
          {value ? <strong>{value < 0 ? `-$` + Math.abs(value) : `$` + value}</strong> : '0'} / {max && <span style={{ fontSize: '13px' }}>${max}</span>}
        </span>}
        {(max === null && endDays !== null) &&<span>
          {winningDays ? <strong>{winningDays}</strong> : '0'} days / {endDays && <span style={{ fontSize: '13px' }}>{endDays} days</span>}
        </span>}

      </div>
    </div>
  );
};

export default ProgressBar;