const PATIENT = Object.freeze({
  patientId: "PAT-7319",
  patientReference: "PT-10482",
  preferredName: "Marcus",
  fullName: "Marcus Hernandez",
  payerMemberId: "MEM-88421"
});

const APPOINTMENT = Object.freeze({
  appointmentId: "APT-6240",
  serviceCode: "CARD-CONSULT",
  appointmentType: "Cardiology consultation",
  provider: "Dr. Sara Tancredi",
  facility: "Central Heart Clinic",
  timeZone: "Asia/Kolkata"
});

function tomorrowAt1030Ist(now = new Date()) {
  const istNow = new Date(now.getTime() + 330 * 60 * 1000);
  istNow.setUTCDate(istNow.getUTCDate() + 1);
  const year = istNow.getUTCFullYear();
  const month = String(istNow.getUTCMonth() + 1).padStart(2, "0");
  const day = String(istNow.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}T10:30:00+05:30`;
}

function evaluateReadiness(input) {
  const missingItems = [];

  if (!input.coverageActive) missingItems.push("Active insurance coverage");
  if (!input.serviceCovered) missingItems.push("Coverage for cardiology consultation");
  if (input.referralRequired) missingItems.push("Cardiology referral");

  // This remains incomplete so the default demo always has a useful next action.
  missingItems.push("Patient consent form");

  return {
    appointmentId: APPOINTMENT.appointmentId,
    ready: missingItems.length === 0,
    missingItems,
    completedItems: ["Demographics confirmed", "Medication list reviewed"],
    fastingRequired: false,
    arrivalMinutesEarly: 20,
    instructions: "Bring a photo ID, insurance card, and current medication list."
  };
}

module.exports = {
  APPOINTMENT,
  PATIENT,
  evaluateReadiness,
  tomorrowAt1030Ist
};
