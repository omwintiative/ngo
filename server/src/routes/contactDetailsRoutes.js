// Contact details (models/ContactDetails.js). Public: GET /api/contact-details
// (404 until the admin first saves; the website then shows its built-in
// details). Admin, mounted at /api/admin/contact-details: GET, and PUT
// { phone, email, location, intro, social: { facebook, instagram, linkedin, whatsapp } }.
const express = require("express");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/admin");
const ContactDetails = require("../models/ContactDetails");
const { serverError } = require("../lib/http");

const { SOCIAL_KEYS, LIMITS } = ContactDetails;
const SOCIAL_LABELS = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", whatsapp: "WhatsApp" };
const ONE = { key: "contact" };

const toJSON = (d) => ({
  phone: d.phone,
  email: d.email,
  location: d.location,
  intro: d.intro,
  social: Object.fromEntries(SOCIAL_KEYS.map((key) => [key, d.social?.[key] || ""])),
  updatedAt: d.updatedAt,
});

const text = (value) => (typeof value === "string" ? value.trim() : "");

// Links must be full https addresses: the website puts them in href, so
// nothing else (javascript:, data:, a path on this site) may get through.
const isHttps = (value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

// Returns { details } or { error }.
const readDetails = (body) => {
  const phone = text(body?.phone);
  const email = text(body?.email);
  const location = text(body?.location);
  const intro = text(body?.intro);

  // No brackets: "+234 (0) 905…" would make a wrong tap-to-call number.
  const digits = (phone.match(/\d/g) || []).length;
  if (!/^\+?[\d -]+$/.test(phone) || digits < 7 || phone.length > LIMITS.phone) {
    return { error: "Enter a phone number using digits and spaces, with + before the country code." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > LIMITS.email) {
    return { error: "Enter a valid email address." };
  }
  if (!location) return { error: "Enter the location." };
  if (location.length > LIMITS.location) {
    return { error: `Please shorten the location to ${LIMITS.location} characters or fewer.` };
  }
  if (!intro) return { error: "Enter the intro text for the Contact page." };
  if (intro.length > LIMITS.intro) {
    return { error: `Please shorten the intro text to ${LIMITS.intro} characters or fewer.` };
  }

  const social = {};
  for (const key of SOCIAL_KEYS) {
    const value = text(body?.social?.[key]);
    if (value && (!isHttps(value) || value.length > LIMITS.link)) {
      return { error: `Enter the full ${SOCIAL_LABELS[key]} address, starting with https://, or leave it empty.` };
    }
    social[key] = value;
  }
  return { details: { phone, email, location, intro, social } };
};

const publicRouter = express.Router();
publicRouter.get("/", async (req, res) => {
  try {
    const details = await ContactDetails.findOne(ONE);
    if (!details) return res.status(404).json({ message: "Contact details not found." });
    return res.json(toJSON(details));
  } catch (error) {
    return serverError(res, error);
  }
});

const adminRouter = express.Router();
adminRouter.use(auth, adminOnly);

adminRouter.get("/", async (req, res) => {
  try {
    const details = await ContactDetails.findOne(ONE);
    return res.json({ details: details ? toJSON(details) : null });
  } catch (error) {
    return serverError(res, error);
  }
});

adminRouter.put("/", async (req, res) => {
  try {
    const { details, error } = readDetails(req.body);
    if (error) return res.status(400).json({ message: error });
    const saved = await ContactDetails.findOneAndUpdate(
      ONE,
      { $set: details },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return res.json({ details: toJSON(saved) });
  } catch (error) {
    return serverError(res, error);
  }
});

module.exports = { publicRouter, adminRouter };
