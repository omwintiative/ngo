// The organisation's contact details (Admin · Contact details): one record.
// Shown on the Contact page (cards, intro, social links) and in the footer;
// the website shows its built-in details until the admin first saves.
const mongoose = require("mongoose");

const SOCIAL_KEYS = ["facebook", "instagram", "linkedin", "whatsapp"];
const LIMITS = { phone: 30, email: 254, location: 120, intro: 500, link: 300 };

const link = { type: String, default: "", trim: true, maxlength: LIMITS.link };

const contactDetailsSchema = new mongoose.Schema(
  {
    // Always "contact": the unique index keeps it to one record.
    key: { type: String, default: "contact", enum: ["contact"], unique: true },
    phone: { type: String, required: true, trim: true, maxlength: LIMITS.phone },
    email: { type: String, required: true, trim: true, maxlength: LIMITS.email },
    location: { type: String, required: true, trim: true, maxlength: LIMITS.location },
    intro: { type: String, required: true, trim: true, maxlength: LIMITS.intro },
    social: { facebook: link, instagram: link, linkedin: link, whatsapp: link },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ContactDetails", contactDetailsSchema);
Object.assign(module.exports, { SOCIAL_KEYS, LIMITS });
