import React from 'react'

function removeCardConfirmation() {
  return (
    <div className='confirmation-container'>
      <div>Are you sure to delete.</div>
      <div className='button-container d-flex'>
        <button className='btn btn-primary'>Yes</button>
        <button className='btn btn-primary'>No</button>
      </div>
    </div>
  )
}


export default removeCardConfirmation;