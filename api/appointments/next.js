const {
  handleOptions,
  requireApiKey,
  requireMethod,
  sendJson
} = require("../../lib/api");
const { APPOINTMENT, PATIENT, tomorrowAt1030Ist } = require("../../lib/mock-data");

module.exports = function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (!requireMethod(req, res, "GET") || !requireApiKey(req, res)) return;

  const patientId = req.query.patientId;
  if (!patientId) {
    return sendJson(res, 400, {
      error: "missing_patient_id",
      message: "Map patientId from the patient lookup response."
    });
  }

  if (patientId !== PATIENT.patientId) {
    return sendJson(res, 404, {
      error: "appointment_not_found",
      message: "No upcoming appointment exists for that patient ID."
    });
  }

  return sendJson(res, 200, {
    appointmentId: APPOINTMENT.appointmentId,
    patientId: PATIENT.patientId,
    scheduledAt: tomorrowAt1030Ist(),
    serviceCode: APPOINTMENT.serviceCode,
    appointmentType: APPOINTMENT.appointmentType,
    provider: APPOINTMENT.provider,
    facility: APPOINTMENT.facility,
    timeZone: APPOINTMENT.timeZone,
    status: "confirmed"
  });
};
