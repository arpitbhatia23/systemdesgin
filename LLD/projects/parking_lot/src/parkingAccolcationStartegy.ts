import type {
  ParkingAllocation as ParkingAllocationStargy,
  ParkingFloor,
  SpotSelectionStrategy,
  Vehicle,
} from "./type.js";

export class ParkingAllocation implements SpotSelectionStrategy {
  public findSpot(
    floors: ParkingFloor[],
    vehicle: Vehicle,
  ): ParkingAllocationStargy | null {
    const sortedFloors = [...floors].sort(
      (a, b) => a.floorNumber - b.floorNumber,
    );

    for (const floor of sortedFloors) {
      // Search spots in configured order
      const spot = floor.findAvailableSpot(vehicle);

      if (spot) {
        return {
          floor,
          spot,
        };
      }
    }
    return null;
  }
}
