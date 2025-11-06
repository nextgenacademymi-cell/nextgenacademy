import mongoose from 'mongoose';
const BookingSchema = new mongoose.Schema({
  playerName: { type: String, required: true },
  parentName: { type: String },
  email: { type: String, required: true },
  phone: { type: String },
  program: { type: String, required: true },
  date: { type: Date, required: true },
  notes: { type: String },
  quantity: { type: Number, default: 1 },
  paymentStatus: { type: String, enum: ['pending','paid','refunded'], default: 'pending' },
  stripeSessionId: { type: String },
  createdAt: { type: Date, default: Date.now },
});
export default mongoose.model('Booking', BookingSchema);
