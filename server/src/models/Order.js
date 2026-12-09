import mongoose from 'mongoose';

export const STATUSES = ['Confirmed', 'Preparing', 'On its way', 'At your door', 'Cancelled'];

const itemSchema = new mongoose.Schema(
  { id: String, name: String, category: String, finish: String, price: Number, quantity: Number, image: String },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // "WOT-1042"
    date: { type: Date, default: Date.now },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, lowercase: true },
    items: { type: [itemSchema], required: true },
    subtotal: Number,
    shipping: Number,
    tax: Number,
    total: Number,
    status: { type: String, enum: STATUSES, default: 'Confirmed' },
    cancelledAt: { type: Date, default: null },
    shippingAddress: { name: String, street: String, cityStateZip: String, country: String },
    shippingMethod: String,
    estimatedDelivery: String,
    paymentLast4: String,
    paymentId: String,
  },
  {
    id: false,
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret._id;
        delete ret.__v;
        delete ret.user;
        delete ret.paymentId;
        // Customers may cancel only until we start preparing the order
        ret.canCancel = ret.status === 'Confirmed';
        // The frontend shows `date` as text, e.g. "25 November 2024". `createdAt` stays ISO for sorting.
        ret.date = new Date(doc.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        return ret;
      },
    },
  }
);

export default mongoose.model('Order', orderSchema);
