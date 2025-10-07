const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(cors());

// MongoDB connection
const mongoURI = 'mongodb+srv://makaniprince00_db_user:EjYUJ8Fi6OEVTfIM@cluster0.ddqko3b.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongoURI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB connection error:', err));

// Payment Schema
const paymentSchema = new mongoose.Schema({
  items: [
    {
      name: String,
      qty: Number,
      price: Number
    }
  ],
  totalAmount: Number,
  paymentMethod: String,
  date: { type: Date, default: Date.now }
});

const Payment = mongoose.model('Payment', paymentSchema);

// Test route
app.get('/', (req, res) => {
  res.send('Backend is working!');
});

// Payment route
app.post('/api/payment', async (req, res) => {
  try {
    const { items, totalAmount, paymentMethod } = req.body;

    const newPayment = new Payment({
      items,
      totalAmount,
      paymentMethod
    });

    await newPayment.save();
    res.status(200).json({ message: '✅ Payment saved successfully!' });
  } catch (error) {
    console.error('Error saving payment:', error);
    res.status(500).json({ error: '❌ Failed to save payment.' });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
