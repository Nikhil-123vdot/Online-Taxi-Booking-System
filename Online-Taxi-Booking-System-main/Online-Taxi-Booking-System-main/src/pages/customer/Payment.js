import React, { useState } from 'react';
import { toast } from 'react-toastify';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import './Payment.css';

const Payment = () => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });
  const [savedCards, setSavedCards] = useState([
    { id: 1, last4: '4242', brand: 'Visa', expiry: '12/25' },
    { id: 2, last4: '5555', brand: 'Mastercard', expiry: '08/26' }
  ]);

  const handleCardChange = (e) => {
    setCardData({ ...cardData, [e.target.name]: e.target.value });
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    
    if (!cardData.cardNumber || !cardData.cardName || !cardData.expiryDate || !cardData.cvv) {
      toast.error('Please fill in all card details');
      return;
    }

    const newCard = {
      id: Date.now(),
      last4: cardData.cardNumber.slice(-4),
      brand: 'Visa',
      expiry: cardData.expiryDate
    };

    setSavedCards([...savedCards, newCard]);
    setCardData({ cardNumber: '', cardName: '', expiryDate: '', cvv: '' });
    toast.success('Card added successfully!');
  };

  const handleRemoveCard = (id) => {
    setSavedCards(savedCards.filter(card => card.id !== id));
    toast.success('Card removed successfully!');
  };

  return (
    <div className="payment-page">
      <h1 className="page-title">Payment Methods 💳</h1>

      <div className="payment-grid">
        <Card title="Add Payment Method">
          <div className="payment-methods">
            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <span>💳 Credit/Debit Card</span>
            </label>
            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="wallet"
                checked={paymentMethod === 'wallet'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <span>👛 Digital Wallet</span>
            </label>
            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="cash"
                checked={paymentMethod === 'cash'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <span>💵 Cash</span>
            </label>
          </div>

          {paymentMethod === 'card' && (
            <form onSubmit={handleAddCard} className="card-form">
              <Input
                label="Card Number"
                type="text"
                name="cardNumber"
                value={cardData.cardNumber}
                onChange={handleCardChange}
                placeholder="1234 5678 9012 3456"
                maxLength="16"
                icon="💳"
              />

              <Input
                label="Cardholder Name"
                type="text"
                name="cardName"
                value={cardData.cardName}
                onChange={handleCardChange}
                placeholder="John Doe"
                icon="👤"
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <Input
                  label="Expiry Date"
                  type="text"
                  name="expiryDate"
                  value={cardData.expiryDate}
                  onChange={handleCardChange}
                  placeholder="MM/YY"
                  maxLength="5"
                  icon="📅"
                />

                <Input
                  label="CVV"
                  type="text"
                  name="cvv"
                  value={cardData.cvv}
                  onChange={handleCardChange}
                  placeholder="123"
                  maxLength="3"
                  icon="🔒"
                />
              </div>

              <Button type="submit" fullWidth>
                Add Card
              </Button>
            </form>
          )}

          {paymentMethod === 'wallet' && (
            <div className="wallet-options">
              <Button fullWidth variant="outline">Connect PayPal</Button>
              <Button fullWidth variant="outline">Connect Google Pay</Button>
              <Button fullWidth variant="outline">Connect Apple Pay</Button>
            </div>
          )}

          {paymentMethod === 'cash' && (
            <div className="cash-info">
              <p>💵 Pay with cash directly to the driver at the end of your ride.</p>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '12px' }}>
                Note: Cash payment is subject to driver availability.
              </p>
            </div>
          )}
        </Card>

        <Card title="Saved Cards">
          {savedCards.length === 0 ? (
            <div className="empty-state">
              <p>No saved cards yet</p>
            </div>
          ) : (
            <div className="saved-cards-list">
              {savedCards.map((card) => (
                <div key={card.id} className="saved-card-item">
                  <div className="card-info">
                    <div className="card-brand">{card.brand}</div>
                    <div className="card-number">•••• {card.last4}</div>
                    <div className="card-expiry">Expires {card.expiry}</div>
                  </div>
                  <Button 
                    variant="danger" 
                    size="small"
                    onClick={() => handleRemoveCard(card.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Transaction History" className="transaction-card">
        <div className="transactions-list">
          <div className="transaction-item">
            <div>
              <div className="transaction-desc">Ride Payment</div>
              <div className="transaction-date">Jan 15, 2024</div>
            </div>
            <div className="transaction-amount">-$25.50</div>
          </div>
          <div className="transaction-item">
            <div>
              <div className="transaction-desc">Ride Payment</div>
              <div className="transaction-date">Jan 14, 2024</div>
            </div>
            <div className="transaction-amount">-$18.75</div>
          </div>
          <div className="transaction-item">
            <div>
              <div className="transaction-desc">Wallet Topup</div>
              <div className="transaction-date">Jan 13, 2024</div>
            </div>
            <div className="transaction-amount credit">+$100.00</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Payment;
