import React from "react";
import api from "./api"; // Ensure api.js folder structure is correct

const PaymentButton = ({ userEmail, onTransactionSuccess }) => {
  
  const handlePayment = async () => {
    try {
      // 1. Backend se Order create karwayein
      const response = await api.post("/api/payment/create-order");
      
      let order;
      // Backend response handling (Agar String aaye toh JSON mein convert karega)
      if (typeof response.data === 'string') {
        try {
          const cleanJson = response.data.replace(/=/g, '": "').replace(/{/g, '{"').replace(/}/g, '"}').replace(/, /g, '", "');
          order = JSON.parse(cleanJson);
        } catch (e) {
          order = response.data; 
        }
      } else {
        order = response.data;
      }

      // 2. Razorpay Checkout Configuration
      const options = {
        key: "", // Aapki Key ID
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Genie Drive Pro",
        description: "Lifetime Premium Storage Upgrade",
        order_id: order.id,
        
        handler: async function (res) {
          try {
            // 3. Payment Verify call (Backend confirm endpoint)
            const verifyRes = await api.post("/api/payment/confirm", {
              razorpay_order_id: res.razorpay_order_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });

            // 💎 SUCCESS LOGIC: Jab Backend confirm kar de
            if (verifyRes.data === "SUBSCRIPTION_ACTIVATED" || verifyRes.status === 200) {
              
              alert("Mubarak ho! Subscription Activate ho gaya hai. 🚀\nAb hum aapko Logout kar rahe hain taaki naya Premium status apply ho sake.");

              // 🔥 TOKEN REFRESH LOGIC 🔥
              // Purana JWT token delete kyunki usme status "FREE" hai
              localStorage.removeItem("token"); 
              
              // User ko login page par bhejo taaki naya "PREMIUM" token mile
              window.location.href = "/login"; 

              if (onTransactionSuccess) {
                onTransactionSuccess();
              }
            }
          } catch (err) {
            console.error("Verification Error:", err);
            alert("Payment verify nahi ho saki. Support se contact karein.");
          }
        },
        prefill: { email: userEmail },
        theme: { color: "#3b82f6" },
        modal: {
          ondismiss: function() {
            console.log("Payment window closed by user");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error("Order Error:", error);
      alert("Order create nahi ho paaya. Network check karein.");
    }
  };

  return (
    <button 
      className="upgrade-pro-btn" 
      onClick={handlePayment}
      style={{
        padding: '12px 24px',
        backgroundColor: '#2563eb',
        color: 'white',
        border: 'none',
        borderRadius: '10px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '600',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }}
    >
      Upgrade to Pro 💎
    </button>
  );
};

export default PaymentButton;