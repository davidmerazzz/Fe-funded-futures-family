import { useEffect, useState } from "react";
import { useAcceptJs } from 'react-acceptjs';
import axios from "axios";
import { getSession } from 'next-auth/react';
import { useRouter } from "next/navigation";
import { Country, State } from 'country-state-city';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CountryDropdown from "../Dropdown/CountryDropdown";
import StateDropdown from "../Dropdown/StateDropdown";
import { handleKeyPress } from "@/utils/generic";

const authData = {
    apiLoginID: '8262DAqYbwzw',
    clientKey: '2CBx6LVq2jQ9mnUZgAwgB8nU9C4aFW37Vm6T2SqTCEqaMSykn7mY6pej7CwBVmkZ'
};

const AuthorizePayment = ({ priceId, accountType, formType, onSendProfileId }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});  // Stores both field errors and global errors
    const [countryCode, setCountryCode] = useState();  // Stores both field errors and global errors
    const [billingDetails, setBillingDetails] = useState({});  // Stores both field errors and global errors
    const router = useRouter();
    const { dispatchData, loading, error } = useAcceptJs({ authData, environment: "PRODUCTION" });
    const [cardData, setCardData] = useState({
        name: '',
        customer_address_id: '',
        city: '',
        countryName: '',
        stateName: '',
        address: '',
        cardNumber: '',
        month: '',
        year: '',
        cardCode: '',
        postalCode: '',
    });

    // Helper function to get the current date (month and year)
    const getCurrentMonthYear = () => {
        const now = new Date();
        return { month: now.getMonth() + 1, year: now.getFullYear() };
    };

    const validateField = (name, value) => {
        let errorMsg = '';

        switch (name) {
            case 'name':
                if (!value.trim()) {
                    errorMsg = 'Name on card is required';
                }
                break;
            case 'cardNumber':
                if (!/^\d{13,19}$/.test(value)) {
                    errorMsg = 'Card number must be between 13 and 19 digits';
                }
                break;
            case 'month':
                const monthValue = parseInt(value, 10);
                if (!/^\d{2}$/.test(value) || monthValue < 1 || monthValue > 12) {
                    errorMsg = 'Month must be between 01 and 12';
                } else {
                    const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
                    if (parseInt(cardData.year, 10) === currentYear && monthValue < currentMonth) {
                        errorMsg = 'Expiration month must be in the future';
                    }
                }
                break;
            case 'year':
                const yearValue = parseInt(value, 10);
                if (!/^\d{4}$/.test(value)) {
                    errorMsg = 'Year must be in YYYY format';
                } else {
                    const { year: currentYear } = getCurrentMonthYear();
                    if (yearValue < currentYear) {
                        errorMsg = 'Expiration year must be in the future';
                    }
                }
                break;
            case 'cardCode':
                if (!/^\d{3,4}$/.test(value)) {
                    errorMsg = 'CVV must be 3 or 4 digits';
                }
                break;
            default:
                break;
        }

        return errorMsg;
    };

    const validateForm = () => {
        const newErrors = {};
        Object.keys(cardData).forEach((key) => {
            const errorMsg = validateField(key, cardData[key]);
            if (errorMsg) {
                newErrors[key] = errorMsg;
            }
        });
        setErrors(newErrors);  // Resetting errors each time to avoid duplicates
        return Object.keys(newErrors).length === 0;
    };

    const handleBlur = (event) => {
        const { name, value } = event.target;
        const errorMsg = validateField(name, value);

        // Update the errors state with only one instance of the error message
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: errorMsg || null,  // If there's no error, remove the key
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        // Clear previous errors before starting validation
        setErrors({});
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const response_dispatch = await dispatchData({ cardData });

            if (!response_dispatch || !response_dispatch.opaqueData) {
                throw new Error('Failed to retrieve token from Authorize.net');
            }

            const session = await getSession();
            let session_token = session ? session.user.access : null;

            const response = await axios.post(
                `${process.env.LOCAL_BASE_URI}/subscription/add-card/`,
                {
                    token: response_dispatch.opaqueData.dataValue,
                    customer_address_id: cardData.customer_address_id,
                    city: cardData.city,
                    state: cardData.state,
                    country: cardData.country,
                    address: cardData.address,
                    zip: cardData.zip
                },
                { headers: { 'Authorization': `Bearer ${session_token}` } }
            );

            formType === 'reset' ? onSendProfileId(response.data.details.payment_profile_id, response.data.details.customer_address_id) :
                checkoutSession(response.data.details.payment_profile_id, response.data.details.customer_address_id);

        } catch (err) {
            console.error('handle submit add-card Payment process error:', err);
            setIsLoading(false);
            toastError('Error in payment', 'top-center', 3000, false, 'colored');
            toastError(err, 'top-center', 3000, false, 'colored');

            // Only set the global error once to avoid duplicates
            setErrors((prevErrors) => ({
                ...prevErrors,
                global: prevErrors.global ? prevErrors.global : 'Failed to process payment. Please try again.'
            }));
        }
    };

    const toastError = (msg, position, autoClose, hideProgressBar, theme) => {
        toast.error(msg, {
            position: position,
            autoClose: autoClose,
            hideProgressBar: hideProgressBar,
            theme: theme
        });
    }

    const getBillingAddress = async () => {
        const session = await getSession();
        let token = null;
        if (session) {
            token = session.user.access;
        }

        axios.get(`${process.env.LOCAL_BASE_URI}/accounts/billing-address/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(response => {
                setBillingDetails(response.data.details[0]);
                if (response.data.details.length > 0) {
                    const addressIdFromApi = response.data.details[0].address_id;
                    const city = response.data.details[0].city;
                    const country = response.data.details[0].country;
                    const state = response.data.details[0].state;
                    const address = response.data.details[0].address;
                    const zip = response.data.details[0].zip;
                    setCardData((prevCardData) => ({
                        ...prevCardData,
                        customer_address_id: addressIdFromApi,
                        city,
                        country,
                        state,
                        address,
                        zip
                    }));
                }

            }).catch(error => {
                console.log(error);
            });
    }

    useEffect(() => {
        getBillingAddress();
    }, [])


    const checkoutSession = async (paymentId, customer_address_id) => {
        const session = await getSession();
        let token = session ? session.user.access : null;

        await axios.post(
            `${process.env.LOCAL_BASE_URI}/subscription/create/`,
            {
                account_type: `${accountType}K Trading Challenge`,
                payment_profile_id: paymentId,
                customer_address_id
            },
            { headers: { 'Authorization': `Bearer ${token}` } }
        ).then(() => {
            setIsLoading(false);
            router.push('/dashboard');
        }).catch(error => {
            console.log(error);
        });
    };

    const handleCountry = (countryCode) => {
        setCardData({ ...cardData, countryName: Country.getAllCountries().find(c => c.isoCode === countryCode)?.name })
        setCountryCode(countryCode);
    }

    const handleState = (state) => {
        setCardData({ ...cardData, stateName: State.getStatesOfCountry(countryCode).find(c => c.isoCode === state)?.name })
    }

    return (
        <>
            {errors.global && <div className="error-message" style={{ color: 'red' }}>{errors.global}</div>}
            {Object.keys(errors).map((key) => (
                errors[key] && key !== 'global' && (
                    <div key={key} className="error-message" style={{ color: 'white' }}>
                        {errors[key]}
                    </div>
                )
            ))}
            <form onSubmit={handleSubmit} className="authorize-form mt-2 container">
                <div style={{ color: '#ccc', marginBottom: '10px' }}>Billing Details</div>

                {billingDetails && <div style={{ color: 'white' }} className="mb-5">
                    <div>Address: {billingDetails && billingDetails.address}</div>
                    <div>City: {billingDetails && billingDetails.city}</div>
                    <div>State: {billingDetails && billingDetails.state}</div>
                    <div>Country: {billingDetails && billingDetails.country}</div>
                    <div>Postal Code: {billingDetails && billingDetails.zip}</div>
                </div>}
                {!billingDetails &&
                    <div className="input-boxes">
                        <CountryDropdown onSelectCountry={handleCountry} countries={Country.getAllCountries()} />

                        {
                            countryCode &&
                            <StateDropdown onSelectState={handleState} states={State.getStatesOfCountry(countryCode)} />
                        }

                        <input
                            type="text"
                            name="city"
                            className="cardCity mb-2"
                            placeholder="City"
                            value={cardData.city}
                            onChange={(event) => setCardData({ ...cardData, city: event.target.value })}
                            onBlur={handleBlur}
                            onKeyPress={handleKeyPress}
                        />
                        <input
                            type="text"
                            name="address"
                            className="cardAddress"
                            placeholder="Street Address"
                            value={cardData.address}
                            onChange={(event) => setCardData({ ...cardData, address: event.target.value })}
                            onBlur={handleBlur}
                            onKeyPress={handleKeyPress}
                        />
                    </div>
                }

                <div style={{ color: '#ccc', marginBottom: '10px', width: '100px' }}>Card Details</div>
                <div className="input-boxes card-detail">

                    <div className="input-boxes">
                        <input
                            type="text"
                            name="name"
                            className="name"
                            placeholder="Name on Card"
                            value={cardData.name}
                            onChange={(event) => setCardData({ ...cardData, name: event.target.value })}
                            onBlur={handleBlur}
                            onKeyPress={handleKeyPress}
                        />
                    </div>

                    <div className="position-relative" style={{ marginBottom: '10px' }}>
                        <input
                            type="text"
                            name="cardNumber"
                            className="cardNumber"
                            placeholder="Card Number"
                            value={cardData.cardNumber}
                            onChange={(event) => setCardData({ ...cardData, cardNumber: event.target.value })}
                            onBlur={handleBlur}
                            maxLength="19" // Limits card number input to 19 characters
                        /><i className="fa-regular fa-credit-card"></i>
                    </div>
                    <div className="expiry-cvv">
                        <input
                            type="text"
                            name="month"
                            placeholder="MM"
                            value={cardData.month}
                            className="month"
                            onChange={(event) => setCardData({ ...cardData, month: event.target.value })}
                            onBlur={handleBlur}
                            maxLength="2" // Limits month input to 2 characters
                        />
                        <input
                            type="text"
                            name="year"
                            placeholder="YYYY"
                            className="year"
                            value={cardData.year}
                            onChange={(event) => setCardData({ ...cardData, year: event.target.value })}
                            onBlur={handleBlur}
                            maxLength="4" // Limits year input to 4 characters
                        />
                        <input
                            type="text"
                            name="cardCode"
                            placeholder="CVV"
                            className="cardCode"
                            value={cardData.cardCode}
                            onChange={(event) => setCardData({ ...cardData, cardCode: event.target.value })}
                            onBlur={handleBlur}
                            maxLength="4" // Limits CVV input to 4 characters (3 or 4 digits)
                        />
                        {!billingDetails && <input
                            type="text"
                            name="postalCode"
                            placeholder="Postal Code"
                            className="postalCode"
                            value={cardData.postalCode}
                            onChange={(event) => setCardData({ ...cardData, postalCode: event.target.value })}
                            onBlur={handleBlur}
                            maxLength="6" // Limits CVV input to 4 characters (3 or 4 digits)
                        />}
                    </div>
                </div>
                <div className="submit-button">
                    <button
                        type="submit"
                        className="btn btn-primary mt-2 position-relative"
                        disabled={loading || isLoading || error}
                    >
                        {isLoading ? 'Processing...' : formType == 'purchase' ? 'Complete Purchase' : 'Reset Account'}
                        {isLoading && <div className="btn-loading"></div>}
                    </button>
                </div>
            </form>
            <ToastContainer />
        </>
    );
};

export default AuthorizePayment;
