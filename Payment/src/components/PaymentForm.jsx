// src/components/PaymentForm.js
import React, { useState } from 'react';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import axios from 'axios';

const PaymentForm = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            // Call backend to create PaymentIntent
            const { data } = await axios.post('http://localhost:5000/api/create-payment', {
                amount: 1000,      // Amount in smallest currency unit (e.g., 1000 = 10.00)
                currency: 'usd'
            });

            const clientSecret = data.clientSecret;

            // Confirm card payment
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                },
            });

            if (result.error) {
                setMessage(result.error.message);
            } else if (result.paymentIntent.status === 'succeeded') {
                setMessage('Payment successful!');
            }
        } catch (error) {
            setMessage('Payment failed. ' + error.message);
        }

        setLoading(false);
    };

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: 400, margin: 'auto' }}>
            <h2>Make a Payment</h2>
            <CardElement options={{ style: { base: { fontSize: '18px' } } }} />
            <button type="submit" disabled={!stripe || loading} style={{ marginTop: '20px' }}>
                {loading ? 'Processing...' : 'Pay'}
            </button>
            {message && <div style={{ marginTop: '15px' }}>{message}</div>}
        </form>
    );
};

export default PaymentForm;
