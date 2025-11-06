import express from 'express';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import cors from 'cors';
import sgMail from '@sendgrid/mail';
import mongoose from 'mongoose';
import Booking from './models/Booking.js';

dotenv.config();
const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));

mongoose.connect(process.env.MONGODB_URI || '', {useNewUrlParser:true, useUnifiedTopology:true})
  .then(()=> console.log('MongoDB connected'))
  .catch(()=> console.log('No MongoDB URI provided'));

app.post('/api/bookings', async (req,res)=> {
  try{
    const { playerName, parentName, email, phone, program, date, notes, quantity } = req.body;
    const booking = await Booking.create({ playerName, parentName, email, phone, program, date, notes, quantity, paymentStatus:'pending' });
    const priceMap = { individual: process.env.PRICE_ID_INDIVIDUAL, group: process.env.PRICE_ID_GROUP, goalkeeper: process.env.PRICE_ID_GOALKEEPER, trial: process.env.PRICE_ID_TRIAL };
    const priceId = priceMap[program] || process.env.PRICE_ID_TRIAL;
    const session = await stripe.checkout.sessions.create({
      payment_method_types:['card'],
      line_items:[{ price: priceId, quantity: quantity || 1 }],
      mode:'payment',
      customer_email: email,
      metadata: { bookingId: booking._id.toString(), program },
      success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/`,
    });
    booking.stripeSessionId = session.id;
    await booking.save();
    res.json({ booking, url: session.url, sessionId: session.id });
  }catch(e){ console.error(e); res.status(500).json({error:'failed'})}
});

app.get('/api/bookings', async (req,res)=> {
  try{
    const { email } = req.query;
    const q = {};
    if(email) q.email = email;
    const list = await Booking.find(q).sort({date:1});
    res.json(list);
  }catch(e){ res.status(500).json({error:'failed'})}
});

app.post('/api/webhook', express.raw({type:'application/json'}), async (req,res)=> {
  const sig = req.headers['stripe-signature'];
  let event;
  try { event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET); }
  catch (err) { console.error(err.message); return res.status(400).send(`Webhook Error: ${err.message}`); }
  if(event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;
    if(bookingId) {
      await Booking.findByIdAndUpdate(bookingId, { paymentStatus:'paid' });
      try {
        await sgMail.send({ to: session.customer_email, from: process.env.FROM_EMAIL, subject:'Booking Confirmed', html:`<p>Your booking is confirmed.</p>` });
        await sgMail.send({ to: process.env.ADMIN_EMAIL, from: process.env.FROM_EMAIL, subject:'New Paid Booking', html:`<p>Booking ${bookingId} paid.</p>` });
      } catch(e){ console.error('sendgrid err', e); }
    }
  }
  res.json({received:true});
});

app.get('/', (req,res)=> res.send('NextGen backend running'));
app.listen(process.env.PORT||5000, ()=> console.log('Server started'));
