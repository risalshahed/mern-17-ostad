import mongoose from "mongoose";

const integer = {
  validator: Number.isInteger,
  message: "{PATH} must be a whole number",
};

export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
      validate: integer,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      lowercase: true,
    },
    image: {
      type: String,
      required: [true, "Image is required"],
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: integer,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Generate slug from name
productSchema.pre("validate", function () {
  if (this.name && (!this.slug || this.isModified("name"))) {
    this.slug = slugify(this.name);
  }
});

productSchema.index({ name: "text", description: "text" });
productSchema.index({ category: 1, price: 1 });

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema);
