const {
  handleOptions,
  readBody,
  requireApiKey,
  requireMethod,
  sendJson
} = require("../../lib/api");
const { APPOINTMENT, PATIENT } = require("../../lib/mock-data");

module.exports = function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, "POST") || !requireApiKey(req, res)) return;

  const body = readBody(req);
  const required = ["memberId", "dateOfService", "serviceCode"];
  const missing = required.filter((field) => body[field] === undefined || body[field] === "");
  if (missing.length) {
    return sendJson(res, 400, {
      error: "missing_eligibility_inputs",
      message: `Provide: ${missing.join(", ")}.`
    });
  }

  if (body.memberId !== PATIENT.payerMemberId || body.serviceCode !== APPOINTMENT.serviceCode) {
    return sendJson(res, 404, {
      error: "coverage_record_not_found",
      message: "No synthetic coverage record matches the supplied member and service."
    });
  }

  return sendJson(res, 200, {
    verificationId: "ELG-39017",
    memberId: PATIENT.payerMemberId,
    dateOfService: body.dateOfService,
    serviceCode: APPOINTMENT.serviceCode,
    coverageActive: true,
    serviceCovered: true,
    copay: 500,
    currency: "INR",
    referralRequired: true
  });
};
