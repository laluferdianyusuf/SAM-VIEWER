import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applySpeedCalibration,
  calculateSinglePointCalibration,
  calculateTwoPointCalibration,
} from "../src/utils/speedCalibration";

describe("speed calibration utils", () => {
  it("applies factor and offset", () => {
    assert.equal(applySpeedCalibration(72, { factor: 80 / 72, offset: 0 }), 80);
    assert.equal(applySpeedCalibration(50, { factor: 1, offset: 5 }), 55);
  });

  it("never returns negative speed", () => {
    assert.equal(applySpeedCalibration(10, { factor: 1, offset: -20 }), 0);
  });

  it("calculates single-point factor", () => {
    const result = calculateSinglePointCalibration(72, 80);
    assert.equal(result.factor, 80 / 72);
    assert.equal(result.offset, 0);
  });

  it("calculates two-point linear calibration", () => {
    const result = calculateTwoPointCalibration(40, 44, 80, 92);
    assert.equal(applySpeedCalibration(40, result), 44);
    assert.equal(applySpeedCalibration(80, result), 92);
  });
});
