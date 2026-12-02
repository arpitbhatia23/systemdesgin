import {
  SpotType,
  type ParkingFloor as IParkingFloor,
  type ParkingSpot,
  type Vehicle,
} from "./type.js";
export class ParkingFloor implements IParkingFloor {
  constructor(
    public floorNumber: number,
    public spots: ParkingSpot[],
  ) {}

  public findAvailableSpot(vehicle: Vehicle): ParkingSpot | null {
    return this.spots.find((spot) => spot.canFit(vehicle)) ?? null;
  }

  public getAvailability(): Record<SpotType, number> {
    const availability: Record<SpotType, number> = {
      [SpotType.motorcycle]: 0,
      [SpotType.car]: 0,
      [SpotType.truck]: 0,
    };

    for (const spot of this.spots) {
      if (!spot.isOccupied) {
        availability[spot.spotType]++;
      }
    }

    return availability;
  }
}
