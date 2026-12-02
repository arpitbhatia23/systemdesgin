import {
  SpotType,
  TicketStatus,
  type ExitReceipt,
  type ParkingFeeCalculation,
  type ParkingFloor,
  type ParkingTicket as ParkingTicketType,
  type SpotSelectionStrategy,
  type Vehicle,
} from "./type.js";
import { ParkingTicket } from "./ParkingTicket.js";
import { Payment, Upi } from "./payment.js";
export class ParkingLot {
  private tickets = new Map<string, ParkingTicketType>();
  private activeVehicle = new Map<string, string>();
  private ticketCouter = 0;
  constructor(
    public floors: ParkingFloor[],
    public strategy: SpotSelectionStrategy,
    public feeCalculator: ParkingFeeCalculation,
    public clock: () => Date = () => new Date(),
  ) {}

  public parkVehicle(vehicle: Vehicle): ParkingTicketType {
    const registration = vehicle.registrationNumber.toLocaleUpperCase();
    if (this.activeVehicle.has(registration)) {
      throw new Error("Vehicle already has an active parking ticket");
    }
    const allocation = this.strategy.findSpot(this.floors, vehicle);
    if (!allocation) {
      throw new Error("No suitable parking spot available");
    }
    const entryTime = this.clock();
    allocation.spot.park(vehicle);
    this.ticketCouter++;
    const ticketId = `TICKET-${this.ticketCouter}`;
    const ticket = new ParkingTicket(
      ticketId,
      vehicle,
      allocation.floor,
      allocation.spot,
      entryTime,
    );
    this.tickets.set(ticketId, ticket);
    this.activeVehicle.set(registration, ticketId);
    return ticket;
  }
  public unpark(ticketId: string): ExitReceipt {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) {
      throw new Error("Invalid ticket ID");
    }
    if (ticket.status !== TicketStatus.active) {
      throw new Error("Ticket is already completed");
    }

    const exitTime = this.clock();
    const totalCharge = this.feeCalculator.calculate(ticket, exitTime);

    const payment = new Payment(new Upi());

    const payment_done = payment.process(totalCharge);
    if (!payment_done.success) {
      throw new Error("payment failed");
    }
    ticket.spot.release();
    ticket.complete(exitTime);
    this.activeVehicle.delete(
      ticket.vehicle.registrationNumber.toLocaleUpperCase(),
    );

    return {
      ticketId: ticket.ticketId,
      registrationNumber: ticket.vehicle.registrationNumber,
      spotId: ticket.spot.spotId,
      floorNumber: ticket.floor.floorNumber,
      entryTime: ticket.entryTime,
      exitTime,
      totalCharge,
    };
  }
  public getAvailability() {
    const floorAvailbaility = this.floors.map((floor) => ({
      floorNumber: floor.floorNumber,
      availability: floor.getAvailability(),
    }));
    const total: Record<SpotType, number> = {
      [SpotType.motorcycle]: 0,
      [SpotType.car]: 0,
      [SpotType.truck]: 0,
    };

    for (const floor of this.floors) {
      const availability = floor.getAvailability();

      for (const type of Object.values(SpotType)) {
        total[type] += availability[type];
      }
    }

    return {
      floors: floorAvailbaility,
      total,
    };
  }
}
