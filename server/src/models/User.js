import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 60 },
    lastName: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
    address: {
      street: { type: String, default: '', maxlength: 200 },
      apartment: { type: String, default: '', maxlength: 60 },
      city: { type: String, default: '', maxlength: 80 },
      state: { type: String, default: '', maxlength: 80 },
      zip: { type: String, default: '', maxlength: 20 },
      country: { type: String, default: '', maxlength: 80 },
    },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    memberSince: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

export default mongoose.model('User', userSchema);