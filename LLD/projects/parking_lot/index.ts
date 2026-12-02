import { ParkingFloor } from "./src/parkingFloor.js";
import { ParkingSpot } from "./src/parkingSpot.js";
import { SpotType, VehicleType } from "./src/type.js";
import { Vehicle } from "./src/vehicle.js";
import { ParkingAllocation } from "./src/parkingAccolcationStartegy.js";
import { ParkingLot } from "./src/parkingLot.js";
import { ParkingFeeCalculation } from "./src/parkingFeeCalucator.js";
const floor1 = new ParkingFloor(1, [
  new ParkingSpot("M1", SpotType.motorcycle),
  new ParkingSpot("C1", SpotType.car),
  new ParkingSpot("T1", SpotType.truck),
]);

const floor2 = new ParkingFloor(2, [
  new ParkingSpot("M2", SpotType.motorcycle),
  new ParkingSpot("C2", SpotType.car),
  new ParkingSpot("T2", SpotType.truck),
]);

const parkingLot = new ParkingLot(
  [floor1, floor2],
  new ParkingAllocation(),
  new ParkingFeeCalculation(),
);

// Vehicle arrives
const car = new Vehicle("CH01AB1234", VehicleType.car);

// Park vehicle
const ticket = parkingLot.parkVehicle(car);

console.log("Ticket:", ticket.ticketId);
console.log("Floor:", ticket.floor.floorNumber);
console.log("Spot:", ticket.spot.spotId);

// Check availability
console.dir(parkingLot.getAvailability(), { depth: null });

// Vehicle exits
const receipt = parkingLot.unpark(ticket.ticketId);

console.log("Parking charge:", receipt.totalCharge);
console.log("Exit receipt:", receipt);

// Spot is available again
console.log(parkingLot.getAvailability());
