import React, {useEffect, useRef} from "react";
import "./style.css"
import CreateTicketSuccessModal from "../../Component/Modal/CreateTicketSuccessModal";
import {useLocation} from "react-router-dom";

const listDropDown = [
    {
        "id": 1,
        "name" : "Motorcycle",
    },
    {
        "id": 2,
        "name" : "Car",
    }
]

function CheckInPage() {
    const [openDropdown, setOpenDropdown] = React.useState(false);
    const [selectedVehicleType, setSelectedVehicleType] = React.useState(listDropDown[0].name);
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [membership, setMembership] = React.useState(null);
    const [vehicleLicenseNumber, setVehicleLicenseNumber] = React.useState('');
    const [openModal, setOpenModal] = React.useState(false);
    const [parkingSession, setParkingSession] = React.useState(null);
    const [error, setError] = React.useState(null);

    const ticketButtonRef = useRef(null);
    const vehicleLicenseInputRef = useRef(null);
    const resetButton = useRef(null);

    const sessionPrice = 3000

    const location = useLocation();
    const params = new URLSearchParams(location.search);
    let place = params.get("place");
    if (place) {
        place = place.replaceAll("_", " ")
    }

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000)
        return () => clearInterval(timer);
    }, [])

    const handleClickDropdown = (id) => {
        setSelectedVehicleType(listDropDown.find(option => option.id === id).name);
        setOpenDropdown(!openDropdown)
    }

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

    const handleCreateTicketClick = (ref) => {
        ref.setAttribute('clicked', '')
        setTimeout(() => {
            ref.removeAttribute('clicked')
            handleCreateTicket(vehicleLicenseNumber).then(r => {
                setParkingSession(r)
                setOpenModal(!openModal)
                setError(null)
                setOpenDropdown(false)
            }).catch(err => {
                console.error(err)
                setError(err.message || 'Failed to create ticket')
            })
        }, 200)
    }

    const handleCreateTicket = async (licenseNumber) => {
        try {
            const response = await fetch(`http://localhost:8080/parking_sessions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    vehicle_license_number: licenseNumber,
                    vehicle_type: selectedVehicleType,
                    place: place,
                    session_price: sessionPrice,
                })
            })

            const data = await response.json();

            if (!response.ok) {
                setError(data.message)
                throw Error(data.message)
            }
            return data
        } catch (error) {
            throw error
        }
    }

    const handleOnKeyDown = async (e) => {
        if (e.key === "Enter") {
            try {
                const response = await
                    fetch(`http://localhost:8080/memberships/license_number/${e.target.value}/vehicle_type/${selectedVehicleType}`, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                        },
                })

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message)
                    // throw Error(data.message)
                    return;
                }

                setMembership(data)
                setError(null)
                setOpenDropdown(false)
            } catch (error) {
                console.error(error)
                setError(error.message || 'Failed to get membership')
            }
        }
    }

    const handleInputVehicleLicenseNumber = (event) => {
        setVehicleLicenseNumber(event.target.value.toUpperCase())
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

    const resetData = () => {
        setMembership(null)
        setVehicleLicenseNumber('')
        setParkingSession(null)
        setOpenModal(false)
    }

    const handleClickReset = (e) => {
        e.setAttribute('clicked', '')
        setTimeout(() => {
            e.removeAttribute('clicked')
            setVehicleLicenseNumber('')
            setMembership(null)
            setError(null)
        }, 200)
    }

    return (
        <div className="check-in-container">
            <div className="check-in-input-container">
                <p className="check-in-input-header">Powered by PARKEE</p>
                <div className="check-in-input-wrapper">
                    <div className="vehicle-license-input-wrapper">
                        <p className="vehicle-license-input-header">
                            Vehicle License
                        </p>
                        <input
                            className="vehicle-license-input"
                            onKeyDown={(e) => handleOnKeyDown(e)}
                            ref={vehicleLicenseInputRef}
                            value={vehicleLicenseNumber}
                            onChange={(e) => handleInputVehicleLicenseNumber(e)}
                            disabled={membership !== null}
                        />
                    </div>
                    <div className="vehicle-type-dropdown-wrapper">
                        <p className="vehicle-type-dropdown-header">Vehicle Type</p>
                        <button className="vehicle-type-dropdown"
                            onClick={() => setOpenDropdown(!openDropdown)}
                            disabled={membership !== null}
                        >
                            {selectedVehicleType}
                            <div className="triangle-down-check-in"></div>
                        </button>
                        <div className="vehicle-type-dropdown-list-wrapper">
                            {openDropdown && (
                                <div className="vehicle-type-dropdown-list-container">
                                    {listDropDown.filter((option) => option.name !== selectedVehicleType).map((item, index) => (
                                        <button
                                            key={index}
                                            className="vehicle-type-dropdown-list"
                                            onClick={() => handleClickDropdown(item.id)}
                                        >
                                            {item.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="entrance-camera-wrapper">
                    <div className="entrance-camera">
                        <div className="entrance-camera-header">
                            <p className="entrance-camera-header-text">Entrance Camera</p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="ticket-submission-component">
                {error && (
                    <p className="ticket-submission-error-notification">Error : {error}</p>
                )}
                <p className="ticket-submission-header">{formatDate(currentTime)}</p>
                <div className="ticket-submission-details">
                    <div className="submission-detail-wrapper">
                        <p>Parking Type{"\u00A0".repeat(6)}:</p>
                        <p>{membership?.parking_type || ''}</p>
                    </div>
                    <div className="submission-detail-wrapper">
                        <p>Member Expiration{"\u00A0".repeat(1)}:</p>
                        <p>{membership?.expiration ? formatdateWithoutTime(membership.expiration) : ''}</p>
                    </div>
                    <div className="submission-detail-wrapper">
                        <p>Name{"\u00A0".repeat(14)}:</p>
                        <p>{membership?.name || ''}</p>
                    </div>
                </div>
                <button
                    className="reset-submission-button"
                    ref={resetButton}
                    onClick={() => handleClickReset(resetButton.current)}
                >
                    Cancel
                </button>
                <button
                    className="ticket-submission-button"
                    ref={ticketButtonRef}
                    onClick={() => handleCreateTicketClick(ticketButtonRef.current)}
                    disabled={membership === undefined || membership === null || error !== null}
                >
                    Create Ticket
                </button>
            </div>
            <CreateTicketSuccessModal trigger={openModal} data={parkingSession} reset={resetData} sessionPrice={sessionPrice} />
        </div>
    )
}

export default CheckInPage;