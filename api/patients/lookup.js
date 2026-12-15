const {
  handleOptions,
  requireApiKey,
  requireMethod,
  sendJson
} = require("../../lib/api");
const { PATIENT } = require("../../lib/mock-data");

module.exports = function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, "GET") || !requireApiKey(req, res)) return;

  const patientReference = req.query.patientReference;
  if (!patientReference) {
    return sendJson(res, 400, {
      error: "missing_patient_reference",
      message: "Provide patientReference, for example PT-10482."
    });
  }

  if (patientReference !== PATIENT.patientReference) {
    return sendJson(res, 404, {
      error: "patient_not_found",
      message: "No synthetic patient matches that reference. Use PT-10482 for the demo."
    });
  }

  return sendJson(res, 200, {
    patientId: PATIENT.patientId,
    preferredName: PATIENT.preferredName,
    fullName: PATIENT.fullName,
    payerMemberId: PATIENT.payerMemberId
  });
};
