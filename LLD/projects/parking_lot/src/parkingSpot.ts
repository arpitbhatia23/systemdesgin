import {
  SpotType,
  VehicleType,
  type ParkingSpot as IParkingSpot,
  type Vehicle,
} from "./type.js";
export class ParkingSpot implements IParkingSpot {
  private parkedvehicle: Vehicle | null = null;
  constructor(
    public spotId: string,
    public spotType: SpotType,
  ) {}

  get isOccupied(): boolean {
    return this.parkedvehicle !== null;
  }
  public canFit(Vehicle: Vehicle): boolean {
    if (this.isOccupied) {
      return false;
    }

    const vehicleSize = this.getSize(Vehicle.type);
    const spotSize = this.getSize(this.spotType);

    return vehicleSize <= spotSize;
  }
  public park(Vehicle: Vehicle): void {
    if (!this.canFit(Vehicle)) {
      throw new Error(`Vehicle cannot park in spot ${this.spotId}`);
    }
    this.parkedvehicle = Vehicle;
  }
  public release(): Vehicle {
    if (!this.parkedvehicle) {
      throw new Error(`Spot ${this.spotId} is already empty`);
    }
    const vehicle = this.parkedvehicle;
    this.parkedvehicle = null;

    return vehicle;
  }
  private getSize(type: VehicleType | SpotType): number {
    const sizes = {
      [VehicleType.motorcycle]: 1,
      [VehicleType.car]: 2,
      [VehicleType.truck]: 3,
    };

    return sizes[type];
  }
}
