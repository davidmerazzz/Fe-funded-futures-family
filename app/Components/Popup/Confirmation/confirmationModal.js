import React from "react";
import './confirmationModal.css';

const ConfirmationModal = ({ show, message, onConfirm, onCancel }) => {
    if (!show) return null;

    return (
        <div className="confirmation-modal-wrapper">
            <div className="confirmation-modal">
                <div className="modal-header border-0">
                    <h5 className="modal-title w-100 text-center">Are you sure?</h5>
                    <button type="button" className="btn-close btn-close-white" onClick={onCancel}></button>
                </div>
                <div className="modal-body px-4 text-center">
                    <p className="fs-6">{message}</p>
                    <div className="d-flex justify-content-around mt-4">
                        <button className="btn btn-secondary px-4" onClick={onCancel}>Cancel</button>
                        <button className="btn btn-danger px-4" onClick={onConfirm}>Confirm</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
