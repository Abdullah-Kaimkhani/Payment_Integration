import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { useState } from 'react';
import axios from 'axios';

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // Step 1: Create payment intent on backend
      const { data } = await axios.post('http://localhost:5000/api/payment/create-payment-intent', {
        amount: 1000, // e.g., $10
        currency: 'usd',
      });

      // Step 2: Confirm payment on client
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (result.error) {
        setMessage(result.error.message);
      } else {
        if (result.paymentIntent.status === 'succeeded') {
          setMessage('✅ Payment successful!');
        }
      }
    } catch (err) {
      setMessage('❌ Error: ' + err.message);
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="mb-2">Enter Card Details</h2>
      <div style={{ padding: '10px', border: '1px solid #ccc', marginBottom: '16px' }}>
        <CardElement />
      </div>
      <button disabled={!stripe || processing} type="submit">
        {processing ? 'Processing...' : 'Pay $10'}
      </button>
      {message && <p style={{ marginTop: '12px', color: 'green' }}>{message}</p>}
    </form>
  );
};

export default CheckoutForm;
