const {
  handleOptions,
  readBody,
  requireApiKey,
  requireMethod,
  sendJson
} = require("../../lib/api");
const { APPOINTMENT, evaluateReadiness } = require("../../lib/mock-data");

module.exports = function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, "POST") || !requireApiKey(req, res)) return;

  const body = readBody(req);
  const required = [
    "appointmentId",
    "coverageActive",
    "serviceCovered",
    "referralRequired"
  ];
  const missing = required.filter((field) => body[field] === undefined || body[field] === "");
  if (missing.length) {
    return sendJson(res, 400, {
      error: "missing_readiness_inputs",
      message: `Provide: ${missing.join(", ")}.`
    });
  }

  if (body.appointmentId !== APPOINTMENT.appointmentId) {
    return sendJson(res, 404, {
      error: "appointment_not_found",
      message: "No synthetic appointment matches the supplied appointment ID."
    });
  }

  const booleanFields = ["coverageActive", "serviceCovered", "referralRequired"];
  const invalid = booleanFields.filter((field) => typeof body[field] !== "boolean");
  if (invalid.length) {
    return sendJson(res, 400, {
      error: "invalid_boolean_values",
      message: `${invalid.join(", ")} must be JSON booleans, not strings.`
    });
  }

  return sendJson(res, 200, evaluateReadiness(body));
};
