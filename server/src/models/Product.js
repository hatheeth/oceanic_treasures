import mongoose from 'mongoose';


export const MATERIALS = ['Ceramic', 'Glass', 'Stoneware', 'Porcelain', 'Brass', 'Seagrass'];

export const COLLECTIONS = ['ornaments', 'home-decor', 'gifts', 'dining'];

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // "prod_001"
    slug: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    price: { type: Number, required: true, min: 0.01 }, // dollars, as in the frontend
    description: { type: String, default: '', maxlength: 2000 },
    material: { type: String, required: true, enum: MATERIALS },
    collections: { type: [{ type: String, enum: COLLECTIONS }], default: [] },
    finish: { type: String, default: '', maxlength: 80 },
    size: { type: String, default: '', maxlength: 120 },
    images: { type: [String], default: [] },
    inStock: { type: Boolean, default: true },
    stock: { type: Number, default: 0, min: 0, validate: Number.isInteger },
  },
  {
    id: false, // we use our own `id` field
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// `category` still appears in the API output (same value as material) so existing
// frontend code such as "Ceramic · Soft ivory" in the cart keeps working.
productSchema.virtual('category').get(function () {
  return this.material;
});

// inStock always follows stock
productSchema.pre('validate', function (next) {
  this.inStock = this.stock > 0;
  next();
});

export default mongoose.model('Product', productSchema);