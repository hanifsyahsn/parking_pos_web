import React, {useEffect} from "react";
import "./style.css"

function CreateTicketSuccessModal({trigger, data, reset, sessionPrice}) {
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

    return (
        <>
        {open ? ( <div className="modal-overlay">
                <div className="modal-content">
                    <p className="modal-header-text">Please Take Your Ticket</p>
                    <div className="modal-information-detail">
                        <div className="modal-information-row">
                            <p className="modal-information-row-text">License Number{"\u00A0".repeat(4)}:{"\u00A0".repeat(1)}</p>
                            <p className="modal-information-row-text">{data.membership.vehicle_license_number}</p>
                        </div>
                        <div className="modal-information-row">
                            <p className="modal-information-row-text">Vehicle Type{"\u00A0".repeat(6)}:{"\u00A0".repeat(1)}</p>
                            <p className="modal-information-row-text">{data.membership.vehicle_type}</p>
                        </div>
                        <div className="modal-information-row">
                            <p className="modal-information-row-text">Check-In Time{"\u00A0".repeat(5)}:{"\u00A0".repeat(1)}</p>
                            <p className="modal-information-row-text">{formatDate(data.check_in_at)}</p>
                        </div>
                        <div className="modal-information-row">
                            <p className="modal-information-row-text">Price Per-Hour{"\u00A0".repeat(4)}:{"\u00A0".repeat(1)}</p>
                            <p className="modal-information-row-text">Rp. {sessionPrice}</p>
                        </div>
                    </div>
                    <p className="modal-ticket-number">{data?.ticket_number || ''}</p>
                    <p className="modal-ticket-footer">Powered By PARKEE</p>
                    <button className="modal-close-button" onClick={() => handleClick()}>
                        Close
                    </button>
                </div>
            </div>) : null}
        </>
    )
}

export default CreateTicketSuccessModal