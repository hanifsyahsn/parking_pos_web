import React, {useEffect} from "react";
import "./style.css"

function PaymentSuccessModal({trigger, data, reset}) {
    const [open, setOpen] = React.useState(false);
    useEffect(() => {
        if (trigger) {
            setOpen(trigger);
        }
    },[trigger]);

    const formatDate = (value) => {
        const date = new Date(value);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = String(date.getFullYear()).padStart(2, '0');
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        const second = String(date.getSeconds()).padStart(2, '0');

        return day + '/' + month + '/' + year + ' ' + hour + ':' + minute + ':' + second;
    }

    const handleClick = () => {
        setOpen(!open);
        reset()
    }

    return(
        <>
            {open && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <p className="modal-header-text">Please Take Your Receipt</p>
                        <div className="modal-information-detail">
                            <div className="modal-information-row">
                                <p className="modal-information-row-text">License Number{"\u00A0".repeat(4)}:{"\u00A0".repeat(1)}</p>
                                <p className="modal-information-row-text">{data?.vehicle_license_number || ''}</p>
                            </div>
                            <div className="modal-information-row">
                                <p className="modal-information-row-text">Vehicle Type{"\u00A0".repeat(6)}:{"\u00A0".repeat(1)}</p>
                                <p className="modal-information-row-text">{data?.vehicle_type || ''}</p>
                            </div>
                            <div className="modal-information-row">
                                <p className="modal-information-row-text">Check-In Time{"\u00A0".repeat(5)}:{"\u00A0".repeat(1)}</p>
                                <p className="modal-information-row-text">{data?.check_in_time ? formatDate(data.check_in_time) : ''}</p>
                            </div>
                            <div className="modal-information-row">
                                <p className="modal-information-row-text">Check-Out Time{"\u00A0".repeat(4)}:{"\u00A0".repeat(1)}</p>
                                <p className="modal-information-row-text">{data?.check_out_time ? formatDate(data.check_out_time) : ''}</p>
                            </div>
                            <div className="modal-information-row">
                                <p className="modal-information-row-text">Amount Paid{"\u00A0".repeat(7)}:{"\u00A0".repeat(1)}</p>
                                <p className="modal-information-row-text">Rp. {data?.amount_paid || 0}</p>
                            </div>
                        </div>
                        <p className="modal-receipt-footer">Powered By PARKEE</p>
                        <button className="modal-close-button" onClick={() => handleClick()}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}

export default PaymentSuccessModal;