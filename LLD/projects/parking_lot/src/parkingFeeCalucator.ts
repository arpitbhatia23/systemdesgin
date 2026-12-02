import {
  VehicleType,
  type ParkingFeeCalculation as IParkingFeeCalculation,
  type ParkingTicket,
} from "./type.js";
export class ParkingFeeCalculation implements IParkingFeeCalculation {
  private readonly hourlyRates: Record<VehicleType, number> = {
    [VehicleType.motorcycle]: 10,
    [VehicleType.car]: 20,
    [VehicleType.truck]: 30,
  };

  public calculate(ticket: ParkingTicket, exitTime: Date): number {
    if (
      Number.isNaN(ticket.entryTime.getTime()) ||
      Number.isNaN(exitTime.getTime())
    ) {
      throw new Error("Invalid entry or exit time");
    }
    const durationMs = exitTime.getTime() - ticket.entryTime.getTime();

    if (durationMs < 0) {
      throw new Error("Exit time cannot be earlier than entry time");
    }

    const durationHours = durationMs / (60 * 60 * 1000);

    const billableHours = Math.max(1, Math.ceil(durationHours));

    const hourlyRate = this.hourlyRates[ticket.vehicle.type];

    return billableHours * hourlyRate;
  }
}
