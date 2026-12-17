// The Express app, without a database connection or a listening port, so
// tests can start it on their own (see test/helpers.js). server.js runs it.
const path = require("path");
const express = require("express");
const cors = require("cors");
const { hasUnsafeKey, UNSAFE_ANSWER } = require("./lib/http");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const adminDonationRoutes = require("./routes/adminDonationRoutes");
const adminMessageRoutes = require("./routes/adminMessageRoutes");
const contactRoutes = require("./routes/contactRoutes");
const galleryRoutes = require("./routes/galleryRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const teamRoutes = require("./routes/teamRoutes");
const pageRoutes = require("./routes/pageRoutes");
const faqRoutes = require("./routes/faqRoutes");
const contactDetailsRoutes = require("./routes/contactDetailsRoutes");
const blogRoutes = require("./routes/blogRoutes");
const contributorRoutes = require("./routes/contributorRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
// Query values stay plain text (no nested objects such as ?email[$ne]=).
app.set("query parser", "simple");

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions =
  allowedOrigins.length === 0 || allowedOrigins.includes("*")
    ? undefined
    : {
        origin(origin, callback) {
          if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
          }

          callback(new Error("Not allowed by CORS"));
        },
      };

app.use(cors(corsOptions));
// Keep the raw body too: Paystack's webhook signature is computed over it.
app.use(
  express.json({
    verify(req, res, buffer) {
      req.rawBody = buffer;
    },
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (hasUnsafeKey(req.body) || hasUnsafeKey(req.query))
    return res.status(400).json(UNSAFE_ANSWER);
  return next();
});

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/auth", authRoutes);
app.use("/api/admin/donations", adminDonationRoutes);
app.use("/api/admin/messages", adminMessageRoutes);
app.use("/api/admin/gallery", galleryRoutes.adminRouter);
app.use("/api/admin/categories", categoryRoutes.adminRouter);
app.use("/api/admin/team", teamRoutes.adminRouter);
app.use("/api/admin/pages", pageRoutes.adminRouter);
app.use("/api/admin/faqs", faqRoutes.adminRouter);
app.use("/api/admin/contact-details", contactDetailsRoutes.adminRouter);
app.use("/api/admin", adminRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/contributors", contributorRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/gallery", galleryRoutes.publicRouter);
app.use("/api/categories", categoryRoutes.publicRouter);
app.use("/api/team", teamRoutes.publicRouter);
app.use("/api/pages", pageRoutes.publicRouter);
app.use("/api/faqs", faqRoutes.publicRouter);
app.use("/api/contact-details", contactDetailsRoutes.publicRouter);

app.get("/api/health", (req, res) => {
  return res.json({ status: "ok" });
});

const shouldServeStaticFrontend = process.env.SERVE_STATIC_FRONTEND === "true";

if (shouldServeStaticFrontend) {
  const staticRoot = path.join(__dirname, "../../");
  app.use(express.static(staticRoot));

  app.get("/", (req, res) => {
    return res.sendFile(path.join(staticRoot, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    return res.json({
      name: "omwi-ngo-api",
      status: "ok",
    });
  });
}

// Last stop for errors: never send internal details (stack traces, database
// messages) to the browser. The real error goes to the server log.
app.use((error, req, res, next) => {
  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Blocked by CORS policy." });
  }
  if (error.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ message: "The request body is not valid JSON." });
  }

  console.error(error);
  return res
    .status(500)
    .json({ message: "Something went wrong. Please try again." });
});

module.exports = app;
