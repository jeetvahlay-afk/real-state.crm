import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    leadType: { type: String, default: 'Buyer' },
    requirement: { type: String, default: 'Buy' },
    sourceId: String,
    status: { type: String, default: 'New' },
    priority: { type: String, default: 'Medium' },
    score: { type: Number, default: 70 },
    budgetMin: Number,
    budgetMax: Number,
    preferredLocations: [String],
    propertyTypes: [String],
    assignedAgentId: String,
    notes: String,
  },
  { timestamps: true }
);

const propertySchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Residential' },
    type: { type: String, default: 'Apartment' },
    transactionType: { type: String, default: 'Sale' },
    status: { type: String, default: 'Available' },
    price: { type: Number, required: true },
    city: { type: String, required: true },
    locality: String,
    address: String,
    areaSqFt: Number,
    bedrooms: Number,
    ownerId: String,
    assignedAgentId: String,
    description: String,
  },
  { timestamps: true }
);

const dealSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    leadId: String,
    contactId: String,
    propertyId: String,
    assignedAgentId: String,
    stage: { type: String, default: 'New Leads' },
    value: { type: Number, required: true },
    probability: { type: Number, default: 25 },
    expectedCloseDate: String,
    lostReason: String,
  },
  { timestamps: true }
);

export const LeadModel = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
export const PropertyModel = mongoose.models.Property || mongoose.model('Property', propertySchema);
export const DealModel = mongoose.models.Deal || mongoose.model('Deal', dealSchema);
