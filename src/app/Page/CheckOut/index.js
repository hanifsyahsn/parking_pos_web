import React, {useEffect, useRef} from "react";
import "./style.css"
import {useLocation} from "react-router-dom";
import PaymentSuccessModal from "../../Component/Modal/PaymentSuccessModal";

const paymentOptions = [
    {
        "id": 1,
        "name": "Cash",
    },
    {
        "id": 2,
        "name": "Tap Cash",
    }
]

const vehicleListDropDown = [
    {
        "id": 1,
        "name" : "Motorcycle",
    },
    {
        "id": 2,
        "name" : "Car",
    }
]

function CheckOutPage() {
    const [openPaymentOptionDropDown, setOpenPaymentOptionDropDown] = React.useState(false);
    const [selectedPaymentOption, setSelectedPaymentOption] = React.useState(paymentOptions[0].name);
    const [selectedVehicleType, setSelectedVehicleType] = React.useState(vehicleListDropDown[0].name);
    const [openVehicleTypeDropDown, setOpenVehicleTypeDropDown] = React.useState(false);
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [vehicleLicenseNumber, setVehicleLicenseNumber] = React.useState('');
    const [parkingSession, setParkingSession] = React.useState(null);
    const [parkingSlipNumber, setParkingSlipNumber] = React.useState('');
    const [hourDuration, setHourDuration] = React.useState(0);
    const [minDuration, setMinDuration] = React.useState(0);
    const [dayDuration, setDayDuration] = React.useState(0);
    const [totalPrice, setTotalPrice] = React.useState(0);
    const [discountPrice, setDiscountPrice] = React.useState(0);
    const [promoPrice, setPromoPrice] = React.useState(0);
    const [error, setError] = React.useState(null);
    const [paymentData, setPaymentData] = React.useState(null);
    const [openPaymentModal, setOpenPaymentModal] = React.useState(false);
    const [voucherCode, setVoucherCode] = React.useState('');

    const resetData = () => {
        setOpenPaymentModal(false)
        setPaymentData(null)
        setError(null)
        setTotalPrice(0)
        setDayDuration(0)
        setMinDuration(0)
        setHourDuration(0)
        setParkingSlipNumber('')
        setParkingSession(null)
        setVehicleLicenseNumber('')
        setVoucherCode('')
        setDiscountPrice(0)
        setPromoPrice(0)
    }

    const location = useLocation();
    const params = new URLSearchParams(location.search);
    let place = params.get("place");
    if (place) {
        place = place.replaceAll("_", " ")
    }

    const paymentButton = useRef(null);
    const cancelButton = useRef(null);

    const handleClickPaymentOption = (id) => {
        setSelectedPaymentOption(paymentOptions.find(option => option.id === id).name);
        setOpenPaymentOptionDropDown(!openPaymentOptionDropDown);
    }

    const handleVehicleTypeDropDownClick = (id) => {
        setSelectedVehicleType(vehicleListDropDown.find(option => option.id === id).name);
        setOpenVehicleTypeDropDown(!openVehicleTypeDropDown);
    }

    const handlePaymentButtonClick = (ref) => {
        ref.setAttribute("clicked", '');
        setOpenVehicleTypeDropDown(false)
        setOpenPaymentOptionDropDown(false)
        setTimeout(() => {
            ref.removeAttribute("clicked");
            handlePayment().then(r => {
                setPaymentData(r)
                setOpenPaymentModal(!openPaymentModal);
                setError(null)
            })
        }, 200)
    }

    const handlePayment = async () => {
        try{
            const response = await fetch("http://localhost:8080/parking_sessions", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    slip_number: parkingSlipNumber,
                    vehicle_license_number: vehicleLicenseNumber,
                    vehicle_type: selectedVehicleType,
                    amount_paid: totalPrice,
                    checkout_time: formatWithOffset(new Date()),
                    payment_methode: selectedPaymentOption,
                    duration_minutes: parkingSession.duration_minutes,
                    place: place,
                })
            })
            const data = await response.json();
            if (!response.ok) {
                setError(data.message);
                throw new Error("Failed to create payment");
            }
            return data
        }catch(err){
            throw err;
        }
    }

    function formatWithOffset(d) {
        const pad = (n, z = 2) => n.toString().padStart(z, '0');
        const tzOffset = -d.getTimezoneOffset(); // in minutes
        const sign = tzOffset >= 0 ? '+' : '-';
        const absOffset = Math.abs(tzOffset);
        const hoursOffset = pad(Math.floor(absOffset / 60));
        const minutesOffset = pad(absOffset % 60);

        return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${d.getMilliseconds()}${sign}${hoursOffset}:${minutesOffset}`;
    }

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000)
        return () => clearInterval(timer);
    }, [])

    const formatDate = (date) => {
        const options = {
            month: "long",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        }

        let formatted = date.toLocaleString("en-US", options)

        const day = date.getDate()
        const suffix =
            day % 10 === 1 && day !== 11
                ? "st"
                : day % 10 === 2 && day !== 12
                    ? "nd"
                    : day % 10 === 3 && day !== 13
                        ? "rd"
                        : "th"
        formatted = formatted.replace(
            new RegExp(`\\b${day}\\b`),
            `${day}${suffix}`
        )

        formatted = formatted.replace(" at", "")

        return formatted
    }

    const handleVehicleLicenseInputKeyDown = async (e) => {
        if (e.key === "Enter") {
            try {
                setError(null)
                const response = await
                    fetch(`http://localhost:8080/parking_sessions/license_number/${vehicleLicenseNumber}/vehicle_type/${selectedVehicleType}/place/${place}`, {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        cache: "no-cache",
                    })
                const data = await response.json()
                if (!response.ok) {
                    setError(data.message)
                    return;
                }
                setParkingSession(data)
                setParkingSlipNumber(data.ticket_number)
                setMinDuration(parseInt(data.duration_minutes % 60))
                setHourDuration(parseInt(data.duration_minutes / 60))
                setDayDuration(parseInt(data.duration_minutes / 1440))
                let price = data.price - discountPrice - promoPrice
                if (price < 0) {
                    price = 0
                }
                setTotalPrice(price)
                setOpenVehicleTypeDropDown(false)
                setOpenPaymentOptionDropDown(false)
                setPromoPrice(data.promo_amount)
            } catch (error) {
                setError(error.message || "Failed to get parking session by license number")
            }
        }
    }

    const formatdateWithoutTime = (date) => {

        const d = new Date(date);
        const day = d.getDate();
        const month = d.toLocaleString("en-US", { month: "long" });
        const year = d.getFullYear();
        const suffix = day % 10 === 1 && day !== 11
            ? 'st'
            : day % 10 === 2 && day !== 12
                ? 'nd'
                : day % 10 === 3 && day !== 13
                    ? 'rd'
                    : 'th'

        return `${month} ${day}${suffix}, ${year}`
    }

    const formatDateSlash = (value) => {
        const date = new Date(value);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = String(date.getFullYear()).padStart(2, '0');
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        const second = String(date.getSeconds()).padStart(2, '0');

        return day + '/' + month + '/' + year + ' ' + hour + ':' + minute + ':' + second;
    }

    const handleParkingSlipNumberInputKeyDown = async (e) => {
        if (e.key === "Enter") {
            try {
                setError(null)
                const response = await fetch(`http://localhost:8080/parking_sessions/ticket_number/${parkingSlipNumber}/vehicle_type/${selectedVehicleType}/place/${place}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    cache: "no-cache",
                })

                const data = await response.json()
                if (!response.ok) {
                    setError(data.message)
                    return;
                }
                setParkingSession(data)
                setParkingSlipNumber(data.ticket_number)
                setVehicleLicenseNumber(data?.membership?.vehicle_license_number || '')
                setMinDuration(parseInt(data.duration_minutes % 60))
                setHourDuration(parseInt(data.duration_minutes / 60))
                setDayDuration(parseInt(data.duration_minutes / 1440))
                let price = data.price - discountPrice - promoPrice
                if (price < 0) {
                    price = 0
                }
                setTotalPrice(price)
                setOpenVehicleTypeDropDown(false)
                setOpenPaymentOptionDropDown(false)
                setPromoPrice(data.promo_amount)
            } catch (error) {
                setError(error.message || "Failed to get parking session by slip number")
            }
        }
    }

    const handleVoucherInputKeyDown = async (e) => {
        if (e.key === "Enter") {
            try {
                const response = await fetch(`http://localhost:8080/vouchers/voucher_code/${voucherCode}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    }
                })
                const data = await response.json()
                if (!response.ok) {
                    setError(data.message)
                    return;
                }
                setDiscountPrice(data.discount_amount)
                setTotalPrice(totalPrice - data.discount_amount)
            } catch (error) {
                setError(error.message || 'Failed to obtain voucher')
            }
        }
    }

    const handleCancelClick = (e) => {
        e.setAttribute('clicked', '')
        setTimeout(() => {
            e.removeAttribute('clicked')
            resetData()
        },200)
    }

    return (
        <div className="check-out-container">
            <PaymentSuccessModal trigger={openPaymentModal} data={paymentData} reset={resetData}/>
            <div className="check-out-inner-container">
                <div className="check-out-input-container">
                    <div className="check-out-input-left-wrapper">
                        <p className="check-out-input-header">Powered by PARKEE</p>
                        <div className="check-out-vehicle-license-input-wrapper">
                            <p className="check-out-vehicle-license-input-header">Vehicle License</p>
                            <input
                                className="check-out-vehicle-license-input"
                                value={vehicleLicenseNumber}
                                onChange={e => setVehicleLicenseNumber(e.target.value.toUpperCase())}
                                onKeyDown={e => handleVehicleLicenseInputKeyDown(e)}
                                disabled={parkingSession !== null}
                            />
                        </div>
                        <div className="check-out-payment-option-dropdown-wrapper">
                            <p className="check-out-payment-option-dropdown-header">Payment Option</p>
                            <div className="check-out-payment-option-dropdown-container">
                                <button
                                    className="check-out-payment-option-dropdown"
                                    onClick={() => setOpenPaymentOptionDropDown(!openPaymentOptionDropDown)}>
                                    <p>{selectedPaymentOption}</p>
                                    <div className="triangle-down-payment-option-check-out"></div>
                                </button>
                                {openPaymentOptionDropDown && (
                                    <div className="check-out-payment-option-dropdown-list-container">
                                        {paymentOptions.filter((option) => option.name !== selectedPaymentOption)
                                            .map((r) => (
                                                <button
                                                    className="check-out-payment-option-dropdown-list"
                                                    onClick={() => handleClickPaymentOption(r.id)}>
                                                    {r.name}</button>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="entrance-camera-check-out-wrapper">
                            <div className="entrance-camera-check-out">
                                <div className="entrance-camera-checkout-header">
                                    <p className="entrance-camera-checkout-header-text">Entrance Camera</p>
                                </div>
                            </div>
                        </div>
                        <div className="entrance-camera-check-out-wrapper">
                            <div className="entrance-camera-check-out">
                                <div className="entrance-camera-checkout-header">
                                    <p className="entrance-camera-checkout-header-text">Entrance Face Camera</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="check-out-input-right-wrapper">
                        <div className="check-out-slip-number-input-wrapper">
                            <p className="check-out-slip-number-input-header">Parking Slip Number</p>
                            <input
                                className="check-out-slip-number-input"
                                value={parkingSlipNumber}
                                disabled={parkingSession !== null}
                                onKeyDown={e => handleParkingSlipNumberInputKeyDown(e)}
                                onChange={e => setParkingSlipNumber(e.target.value.toUpperCase())}
                            />
                        </div>
                        <div className="check-out-vehicle-type-dropdown-wrapper">
                            <p className="check-out-vehicle-type-dropdown-header">Vehicle Type</p>
                            <div className="check-out-vehicle-type-dropdown-button-wrapper">
                                <button
                                    className="check-out-vehicle-type-dropdown-button"
                                    onClick={() => setOpenVehicleTypeDropDown(!openVehicleTypeDropDown)}
                                    disabled={parkingSession !== null}
                                >
                                    <p>{selectedVehicleType}</p>
                                    <div className="triangle-down-vehicle-type-check-out"></div>
                                </button>
                                {openVehicleTypeDropDown && (
                                    <div className="check-out-vehicle-type-dropdown-list-wrapper">
                                        {vehicleListDropDown.filter((option) => option.name !== selectedVehicleType)
                                            .map((r) => (
                                                <button
                                                    className="check-out-vehicle-type-dropdown-list"
                                                    onClick={() => handleVehicleTypeDropDownClick(r.id)}
                                                >
                                                    {r.name}</button>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="check-out-voucher-code-input-wrapper">
                            <p className="check-out-voucher-code-input-header">Voucher Code</p>
                            <input
                                className="check-out-voucher-code-input"
                                value={voucherCode}
                                onChange={e => setVoucherCode(e.target.value.toUpperCase())}
                                onKeyDown={e => handleVoucherInputKeyDown(e)}
                                disabled={parkingSession === null}
                            />
                        </div>
                        <div className="entrance-camera-check-out-wrapper">
                            <div className="entrance-camera-check-out">
                                <div className="entrance-camera-checkout-header">
                                    <p className="entrance-camera-checkout-header-text">Exit Camera</p>
                                </div>
                            </div>
                        </div>
                        <div className="entrance-camera-check-out-wrapper">
                            <div className="entrance-camera-check-out">
                                <div className="entrance-camera-checkout-header">
                                    <p className="entrance-camera-checkout-header-text">Exit Face Camera</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="ticket-payment-submission-container">
                    {error && (
                        <p className="ticket-payment-submission-error-notification">Error : {error}</p>
                    )}
                    <p className="ticket-payment-submission-header">{formatDate(currentTime)}</p>
                    <div className="ticket-payment-submission-details-wrapper">
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Gate System{"\u00A0".repeat(7)}:</p>
                            <p className="submission-text">CASUAL_POS</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Parking Type{"\u00A0".repeat(6)}:</p>
                            <p className="submission-text">{parkingSession?.membership?.parking_type || ''}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Member Expiration :</p>
                            <p className="submission-text">{parkingSession?.membership?.expiration ? formatdateWithoutTime(parkingSession.membership.expiration) : ''}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Vehicle Type{"\u00A0".repeat(6)}:</p>
                            <p className="submission-text">{parkingSession?.membership?.vehicle_type || ''}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Check-In Time{"\u00A0".repeat(5)}:</p>
                            <p className="submission-text">{parkingSession?.check_in_at ? formatDateSlash(parkingSession.check_in_at) : ''}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Check-Out Time{"\u00A0".repeat(4)}:</p>
                            <p className="submission-text">{parkingSession?.check_out_at ? formatDateSlash(parkingSession.check_out_at) : ''}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Session{"\u00A0".repeat(11)}:</p>
                            <p className="submission-text">Rp. {parkingSession?.session_price || 0}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Discount{"\u00A0".repeat(10)}:</p>
                            <p className="submission-text">Rp. {discountPrice}</p>
                        </div>
                        <div className="payment-submission-detail-wrapper">
                            <p className="submission-text">Promo{"\u00A0".repeat(13)}:</p>
                            <p className="submission-text">Rp. {promoPrice}</p>
                        </div>
                    </div>
                    <div className="ticket-payment-summary-wrapper">
                        <div className="ticket-payment-summary-details-wrapper">
                            <p className="ticket-payment-summary-text">Duration{"\u00A0".repeat(3)}:{"\u00A0".repeat(2)}</p>
                            <p className="ticket-payment-summary-text">{dayDuration}d {hourDuration}h {minDuration}m</p>
                        </div>
                        <div className="ticket-payment-summary-details-wrapper">
                            <p className="ticket-payment-summary-text">Total{"\u00A0".repeat(6)}:{"\u00A0".repeat(2)}</p>
                            <p className="ticket-payment-summary-text">Rp. {totalPrice}</p>
                        </div>
                        <button
                            className="ticket-payment-summary-reset-button"
                            onClick={() => handleCancelClick(cancelButton.current)}
                            ref={cancelButton}
                        >
                            Cancel
                        </button>
                        <button
                            className="ticket-payment-button"
                            ref={paymentButton}
                            onClick={() => handlePaymentButtonClick(paymentButton.current)}
                            disabled={parkingSession === null}
                        >
                        Submit Payment</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CheckOutPage;