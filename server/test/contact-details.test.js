// Contact details (Admin · Contact details).
const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
// helpers first: it sets the stand-in settings the app needs at load time
const { startServer, createAdmin, request, signIn } = require("./helpers");
const ContactDetails = require("../src/models/ContactDetails");

let server;
let cookie;

before(async () => {
  server = await startServer();
  await createAdmin();
  ({ cookie } = await signIn(server.base));
});
after(() => server.stop());
beforeEach(() => ContactDetails.deleteMany({}));

const api = (method, path, body) => request(server.base, method, path, { cookie, body });

const valid = {
  phone: " +234 905 684 9780 ",
  email: " info@omwinitiative.org ",
  location: " Imo State, Nigeria ",
  intro: " We want to hear from you. ",
  social: { facebook: " https://www.facebook.com/omwi ", instagram: "" },
};

test("contact details: 'not found' until saved, then public and trimmed; saving again replaces them", async () => {
  assert.equal((await request(server.base, "GET", "/api/contact-details")).status, 404);
  assert.equal((await api("GET", "/api/admin/contact-details")).body.details, null);

  const saved = await api("PUT", "/api/admin/contact-details", valid);
  assert.equal(saved.status, 200);
  const page = await request(server.base, "GET", "/api/contact-details");
  assert.equal(page.status, 200);
  assert.deepEqual(
    { ...page.body, updatedAt: undefined },
    {
      phone: "+234 905 684 9780",
      email: "info@omwinitiative.org",
      location: "Imo State, Nigeria",
      intro: "We want to hear from you.",
      social: { facebook: "https://www.facebook.com/omwi", instagram: "", linkedin: "", whatsapp: "" },
      updatedAt: undefined,
    },
  );

  await api("PUT", "/api/admin/contact-details", { ...valid, location: "Owerri, Imo State", social: {} });
  const again = await request(server.base, "GET", "/api/contact-details");
  assert.equal(again.body.location, "Owerri, Imo State");
  assert.equal(again.body.social.facebook, "", "a link left out is removed");
  assert.equal(await ContactDetails.countDocuments(), 1, "always one record");
});

test("contact details: invalid details are refused; only the admin saves", async () => {
  const bad = async (change) => (await api("PUT", "/api/admin/contact-details", { ...valid, ...change })).status;
  assert.equal(await bad({ phone: "" }), 400);
  assert.equal(await bad({ phone: "call us" }), 400);
  assert.equal(await bad({ phone: "12345" }), 400, "too few digits");
  assert.equal(await bad({ phone: "+234 (0) 905 684 9780" }), 400, "no brackets: they would break the call link");
  assert.equal(await bad({ phone: "1".repeat(31) }), 400);
  assert.equal(await bad({ email: "info@" }), 400);
  assert.equal(await bad({ location: "  " }), 400);
  assert.equal(await bad({ location: "x".repeat(121) }), 400);
  assert.equal(await bad({ intro: "" }), 400);
  assert.equal(await bad({ intro: "x".repeat(501) }), 400);
  assert.equal(await bad({ social: { facebook: "http://www.facebook.com/omwi" } }), 400, "https only");
  assert.equal(await bad({ social: { instagram: "javascript:alert(1)" } }), 400);
  assert.equal(await bad({ social: { linkedin: "www.linkedin.com/company/omwi" } }), 400, "full address");
  assert.equal(await bad({ social: { whatsapp: `https://wa.me/${"1".repeat(300)}` } }), 400);
  assert.equal(await bad({ email: { $ne: "" } }), 400, "no query operators");

  const anonymous = await request(server.base, "PUT", "/api/admin/contact-details", { body: valid });
  assert.equal(anonymous.status, 401);
  assert.equal((await request(server.base, "GET", "/api/admin/contact-details")).status, 401);
  assert.equal(await ContactDetails.countDocuments(), 0);
});
