import api from '../api/axios';

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// Opens Razorpay for an existing PENDING order, then verifies on the backend.
// Resolves with the verified payment result, rejects with an Error(message).
export async function payForOrder(orderId, user) {
  const loaded = await loadRazorpay();
  if (!loaded) throw new Error('Could not load Razorpay. Check your internet connection.');

  let payment;
  try {
    const { data } = await api.post(`/payments/orders/${orderId}`);
    payment = data;
  } catch (e) {
    throw new Error(e.response?.data?.message || 'Could not start payment');
  }

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: payment.keyId,
      amount: payment.amount,
      currency: payment.currency,
      name: 'ShopEase',
      description: `Order #${orderId}`,
      order_id: payment.razorpayOrderId,
      prefill: { name: user?.name, email: user?.email },
      handler: async (response) => {
        try {
          const { data } = await api.post('/payments/verify', {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          resolve(data);
        } catch (e) {
          reject(new Error(e.response?.data?.message || 'Payment verification failed'));
        }
      },
      modal: {
        // closing the popup without paying
        ondismiss: () => reject(new Error('Payment was not completed')),
      },
    });
    rzp.open();
  });
}