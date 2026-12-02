import { VehicleType, type Vehicle as IVehicle } from "./type.js";

export class Vehicle implements IVehicle {
  constructor(
    public registrationNumber: string,
    public type: VehicleType,
  ) {
    if (!registrationNumber.trim()) {
      throw new Error("Registration number is required");
    }
  }
}
