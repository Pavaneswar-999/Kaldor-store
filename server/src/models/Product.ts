import mongoose, { type Document, Schema } from 'mongoose';

export type ProductCategory = 'hoodies' | 'sweaters' | 'headwear' | 'outerwear' | 'accessories';

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
}

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductSize {
  label: string;
  stock: number;
}

export interface FabricSpec {
  gsm: string;
  material: string;
  thermalRating: string;
  fit: string;
  care: string;
}

export interface IProduct extends Document {
  title: string;
  slug: string;
  sku: string;
  category: ProductCategory;
  subtitle: string;
  description: string;
  fabricSpec: FabricSpec;
  price: number;
  images: ProductImage[];
  colors: ProductColor[];
  sizes: ProductSize[];
  totalStock: number;
  featured: boolean;
  isNewArrival: boolean;
  lookbookIndex: number | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    category: {
      type: String,
      enum: ['hoodies', 'sweaters', 'headwear', 'outerwear', 'accessories'],
      required: true,
      index: true,
    },
    subtitle: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    fabricSpec: {
      gsm: { type: String, required: true, trim: true },
      material: { type: String, required: true, trim: true },
      thermalRating: { type: String, required: true, trim: true },
      fit: { type: String, required: true, trim: true },
      care: { type: String, required: true, trim: true },
    },
    price: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: (v: number) => Number.isInteger(v),
        message: 'Price must be a whole-dollar USD integer',
      },
    },
    images: [
      {
        url: { type: String, required: true, trim: true },
        alt: { type: String, required: true, trim: true },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    colors: [
      {
        name: { type: String, required: true, trim: true },
        hex: { type: String, required: true, trim: true },
        image: { type: String, trim: true },
      },
    ],
    sizes: [
      {
        label: { type: String, required: true, trim: true },
        stock: { type: Number, required: true, min: 0, default: 0 },
      },
    ],
    totalStock: { type: Number, default: 0, index: true },
    featured: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    lookbookIndex: { type: Number, default: null, index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  this.totalStock = this.sizes.reduce((sum, s) => sum + Math.max(0, s.stock), 0);
  next();
});

productSchema.index({ title: 'text', subtitle: 'text', description: 'text', tags: 'text', category: 'text' });
productSchema.index({ category: 1, price: 1, createdAt: -1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
