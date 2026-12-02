import {
  TicketStatus,
  type ParkingTicket as IParkingTicket,
  type ParkingFloor,
  type ParkingSpot,
  type Vehicle,
} from "./type.js";
export class ParkingTicket implements IParkingTicket {
  public status: TicketStatus = TicketStatus.active;
  public exitTime: Date | null = null;
  constructor(
    public readonly ticketId: string,
    public readonly vehicle: Vehicle,
    public readonly floor: ParkingFloor,
    public readonly spot: ParkingSpot,
    public readonly entryTime: Date,
  ) {}
  public complete(exitTime: Date): void {
    if (this.status !== TicketStatus.active) {
      throw new Error("Ticket is already completed");
    }

    this.exitTime = exitTime;
    this.status = TicketStatus.completed;
  }
}
