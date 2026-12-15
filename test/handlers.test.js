const test = require("node:test");
const assert = require("node:assert/strict");

const patientLookup = require("../api/patients/lookup");
const nextAppointment = require("../api/appointments/next");
const eligibility = require("../api/coverage/eligibility");
const readiness = require("../api/appointments/readiness");

function responseDouble() {
  return {
    statusCode: null,
    body: null,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    end() {
      return this;
    }
  };
}

function invoke(handler, req) {
  const res = responseDouble();
  handler({ headers: {}, query: {}, ...req }, res);
  return res;
}

test("the four endpoints form a valid dependency chain", () => {
  const patient = invoke(patientLookup, {
    method: "GET",
    query: { patientReference: "PT-10482" }
  });
  assert.equal(patient.statusCode, 200);
  assert.equal(patient.body.fullName, "Marcus Hernandez");

  const appointment = invoke(nextAppointment, {
    method: "GET",
    query: { patientId: patient.body.patientId }
  });
  assert.equal(appointment.statusCode, 200);
  assert.equal(appointment.body.provider, "Dr. Sara Tancredi");

  const coverage = invoke(eligibility, {
    method: "POST",
    body: {
      memberId: patient.body.payerMemberId,
      dateOfService: appointment.body.scheduledAt,
      serviceCode: appointment.body.serviceCode
    }
  });
  assert.equal(coverage.statusCode, 200);
  assert.equal(coverage.body.referralRequired, true);

  const precheck = invoke(readiness, {
    method: "POST",
    body: {
      appointmentId: appointment.body.appointmentId,
      coverageActive: coverage.body.coverageActive,
      serviceCovered: coverage.body.serviceCovered,
      referralRequired: coverage.body.referralRequired
    }
  });
  assert.equal(precheck.statusCode, 200);
  assert.equal(precheck.body.ready, false);
  assert.deepEqual(precheck.body.missingItems, [
    "Cardiology referral",
    "Patient consent form"
  ]);
});
