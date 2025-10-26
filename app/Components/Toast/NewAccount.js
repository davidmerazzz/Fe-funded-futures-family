import toast from 'react-hot-toast';

export const showNewAccountToast = (accountId) => {
    toast.custom((t) => (
        <div
            className="toast show align-items-center bg-light text-success border-0 p-2 rounded d-flex shadow-sm"
            style={{
                width: '300px',
                fontSize: '0.875rem',
            }}
        >
            <div className="d-flex flex-column text-center w-100 align-items-center">
                <strong>🎉 Account Created</strong>
                <small className="text-muted">Your new account: <code className="mt-1 text-primary bg-light p-1 rounded fs-6">{accountId}</code></small>
            </div>
            <button
                type="button"
                className="btn-close btn-close-sm ms-auto"
                aria-label="Close"
                onClick={() => toast.dismiss(t.id)}
            ></button>
        </div>
    ), {
        duration: Infinity,
    });
};
