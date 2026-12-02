enum VehicleType {
  car = "car",
  motorcycle = "motorcycle",
  truck = "truck",
}

enum SpotType {
  car = "car",
  motorcycle = "motorcycle",
  truck = "truck",
}
enum TicketStatus {
  active = "active",
  completed = "completed",
}

interface Vehicle {
  registrationNumber: string;
  type: VehicleType;
}

interface ParkingSpot {
  spotId: string;
  spotType: SpotType;
  isOccupied: boolean;
  canFit: (Vehicle: Vehicle) => boolean;
  park: (Vehicle: Vehicle) => void;
  release: () => Vehicle;
}

interface ParkingFloor {
  floorNumber: number;
  spots: ParkingSpot[];
  findAvailableSpot: (vehicle: Vehicle) => ParkingSpot | null;
  getAvailability: () => Record<SpotType, number>;
}

interface ParkingTicket {
  ticketId: string;
  vehicle: Vehicle;
  spot: ParkingSpot;
  floor: ParkingFloor;
  entryTime: Date;
  status: TicketStatus;
  exitTime: Date | null;
  complete: (exitTime: Date) => void;
}
interface ParkingFeeCalculation {
  calculate: (ticket: ParkingTicket, exitTime: Date) => number;
}
interface SpotSelectionStrategy {
  findSpot(floors: ParkingFloor[], vehicle: Vehicle): ParkingAllocation | null;
}
interface ParkingAllocation {
  floor: ParkingFloor;
  spot: ParkingSpot;
}
interface ExitReceipt {
  ticketId: string;
  registrationNumber: string;
  spotId: string;
  floorNumber: number;
  entryTime: Date;
  exitTime: Date;
  totalCharge: number;
}
interface PaymentResult {
  success: boolean;
  amount: number;
}
interface PaymentMethod {
  pay(amount: number): PaymentResult;
}
export {
  VehicleType,
  SpotType,
  type Vehicle,
  type ParkingSpot,
  type ParkingFloor,
  type ParkingTicket,
  TicketStatus,
  type ParkingFeeCalculation,
  type ParkingAllocation,
  type SpotSelectionStrategy,
  type ExitReceipt,
  type PaymentMethod,
  type PaymentResult,
};
