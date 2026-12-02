# 🚗 Parking Lot System

### Machine-Coding Case Study · Low-Level Design

**JavaScript · Object-Oriented Design · Interview Practice**

![Status](https://img.shields.io/badge/Level-Beginner--Intermediate-blue)
![Language](https://img.shields.io/badge/Language-JavaScript-yellow)
![Progress](https://img.shields.io/badge/Status-Not%20Started-lightgrey)

_A complete requirements specification — design it yourself, one stage at a time._

</div>

---

## 🧭 Table of Contents

1. [Problem Statement](#1--problem-statement)
2. [Functional Requirements](#2--functional-requirements)
3. [Domain Rules](#3--domain-rules)
4. [Parking Lot Configuration](#4--parking-lot-configuration)
5. [System Workflows](#5--system-workflows)
6. [Suggested Class Design](#6--suggested-class-design)
7. [Edge Cases](#7--edge-cases)
8. [Acceptance Checklist](#8--acceptance-checklist)
9. [Test Scenarios](#9--test-scenarios)
10. [Implementation Roadmap](#10--implementation-roadmap)
11. [Out of Scope](#11--out-of-scope)

---

## 1 · Problem Statement

Design and implement a parking lot system for a shopping mall.

The parking lot contains **multiple floors**, and each floor contains different types of parking spots. Customers arrive with vehicles, receive a parking ticket, park in an available suitable spot, and pay when leaving.

The system must manage:

- Vehicle entry and exit
- Parking spot allocation
- Ticket generation and validation
- Parking fee calculation
- Spot release
- Availability tracking

> **Goal:** Build a maintainable object-oriented system—not just a collection of functions.

---

## 2 · Functional Requirements

|  #  | Feature                | What the system must do                             |
| :-: | ---------------------- | --------------------------------------------------- |
| 01  | 🏢 Multiple floors     | Support more than one parking floor.                |
| 02  | 🅿️ Multiple spot types | Support motorcycle, car, and truck spots.           |
| 03  | 🚘 Vehicle entry       | Accept a vehicle when a suitable spot is available. |
| 04  | 🎯 Spot allocation     | Find and assign an available compatible spot.       |
| 05  | 🎟️ Ticket generation   | Create a unique ticket for each successful entry.   |
| 06  | 🚪 Vehicle exit        | Validate the ticket and release the occupied spot.  |
| 07  | 💳 Payment             | Calculate the parking charge at exit.               |
| 08  | 📊 Availability        | Show available spots by floor and spot type.        |

---

## 3 · Domain Rules

### 3.1 Vehicle ↔ Spot Compatibility

A vehicle may use a spot of its own size or a larger size.

| Vehicle       | Motorcycle spot | Car spot | Truck spot |
| ------------- | :-------------: | :------: | :--------: |
| 🏍️ Motorcycle |       ✅        |    ✅    |     ✅     |
| 🚗 Car        |       ❌        |    ✅    |     ✅     |
| 🚚 Truck      |       ❌        |    ❌    |     ✅     |

**Rules**

- A smaller vehicle may use a larger spot.
- A larger vehicle must never use a smaller spot.
- An occupied spot is not available.
- One active parking session occupies exactly one spot.

### 3.2 Allocation Strategy

Use a deterministic first-fit strategy:

1. Search floors in ascending order: Floor 1, Floor 2, and so on.
2. Within each floor, search spots in ascending order.
3. Select the **first available compatible spot**.
4. If no suitable spot exists, reject the request and do not create a ticket.

> In this exercise, “nearest” means the first compatible spot in the configured floor/spot ordering. No physical-distance calculation is required.

### 3.3 Ticket Requirements

Every successful entry creates a unique ticket containing:

| Field      | Description                   |
| ---------- | ----------------------------- |
| Ticket ID  | Unique identifier             |
| Vehicle    | Vehicle details               |
| Floor      | Assigned floor                |
| Spot       | Assigned spot                 |
| Entry time | Timestamp when parking begins |
| Status     | Active or completed           |

A ticket must be created **only after** a suitable spot has been allocated successfully.

### 3.4 Parking Charges

| Vehicle type  | Rate per hour |
| ------------- | ------------: |
| 🏍️ Motorcycle |           ₹10 |
| 🚗 Car        |           ₹20 |
| 🚚 Truck      |           ₹30 |

**Billing rules**

- Minimum charge: **1 hour**.
- Round every partial hour **up** to the next full hour.
- Calculate duration using entry and exit timestamps.

```text
durationMs   = exitTime - entryTime
durationHrs  = durationMs / (60 * 60 * 1000)
billableHrs  = max(1, ceil(durationHrs))
totalCharge  = billableHrs * hourlyRate
```

| Actual duration | Billable hours | Motorcycle | Car | Truck |
| --------------- | -------------: | ---------: | --: | ----: |
| 20 minutes      |              1 |        ₹10 | ₹20 |   ₹30 |
| 1 hour          |              1 |        ₹10 | ₹20 |   ₹30 |
| 1 hr 10 min     |              2 |        ₹20 | ₹40 |   ₹60 |
| 2 hr 30 min     |              3 |        ₹30 | ₹60 |   ₹90 |

**Testing tip:** Make time injectable or pass timestamps into the relevant operation. Avoid tests that depend on waiting for real time to pass.

---

## 4 · Parking Lot Configuration

For the first version, configure **2 floors × 3 spots = 6 spots**.

### 🅿️ Floor 1

| Spot ID | Type       | Initial state |
| ------- | ---------- | ------------- |
| `M1`    | Motorcycle | 🟢 Available  |
| `C1`    | Car        | 🟢 Available  |
| `T1`    | Truck      | 🟢 Available  |

### 🅿️ Floor 2

| Spot ID | Type       | Initial state |
| ------- | ---------- | ------------- |
| `M2`    | Motorcycle | 🟢 Available  |
| `C2`    | Car        | 🟢 Available  |
| `T2`    | Truck      | 🟢 Available  |

### Initial capacity

| Metric           | Count |
| ---------------- | ----: |
| Floors           |     2 |
| Spots per floor  |     3 |
| Total spots      | **6** |
| Motorcycle spots |     2 |
| Car spots        |     2 |
| Truck spots      |     2 |

Keep the design configurable. Do not hard-code the allocation algorithm to these six spots.

---

## 5 · System Workflows

### 5.1 Vehicle Entry Flow

```mermaid
flowchart TD
    A([Vehicle arrives]) --> B[Receive vehicle details]
    B --> C{Valid vehicle type?}
    C -- No --> X[Reject request]
    C -- Yes --> D[Search floors in order]
    D --> E[Find first available compatible spot]
    E --> F{Spot found?}
    F -- No --> Y[Reject: Parking full for this vehicle]
    F -- Yes --> G[Mark spot occupied]
    G --> H[Record entry timestamp]
    H --> I[Generate unique ticket]
    I --> J([Return active ticket])
```

### 5.2 Vehicle Exit Flow

```mermaid
flowchart TD
    A([Vehicle requests exit]) --> B[Receive ticket ID]
    B --> C{Ticket exists and active?}
    C -- No --> X[Reject exit]
    C -- Yes --> D[Record exit timestamp]
    D --> E[Calculate billable hours]
    E --> F[Calculate parking fee]
    F --> G[Complete payment flow]
    G --> H[Mark ticket completed]
    H --> I[Release parking spot]
    I --> J([Return exit summary])
```

**Consistency rule:** If validation or payment fails, do not accidentally release the spot or mark the ticket completed. Keep the session state consistent.

### 5.3 Availability View

The system should report:

- Available spots on each floor
- Available spots by spot type
- Total available spots
- Optionally, occupied spots

Example display format:

```text
FLOOR 1
  Motorcycle: 1 available
  Car:        0 available
  Truck:      1 available

FLOOR 2
  Motorcycle: 2 available
  Car:        2 available
  Truck:      2 available

TOTAL AVAILABLE: 8
```

> The numbers above demonstrate formatting only. Your implementation must calculate availability from actual spot state.

---

## 6 · Suggested Class Design

These are **candidate entities**, not a mandatory design. Decide each class's responsibility before coding.

| Class                  | Possible responsibility                           |
| ---------------------- | ------------------------------------------------- |
| `Vehicle`              | Store registration number and vehicle type.       |
| `ParkingSpot`          | Store spot ID, type, and occupancy state.         |
| `ParkingFloor`         | Manage spots belonging to one floor.              |
| `ParkingLot`           | Coordinate floors, entry, exit, and availability. |
| `ParkingTicket`        | Store one parking session's details and status.   |
| `ParkingFeeCalculator` | Calculate charges from vehicle type and duration. |
| `Payment`              | Optionally represent payment details/status.      |

### Candidate relationship diagram

This is a starting point for discussion—not a finished class design. Refine it as you make design decisions.

```mermaid
classDiagram
    class ParkingLot {
      -floors
      +parkVehicle(vehicle)
      +unparkVehicle(ticketId)
      +getAvailability()
    }
    class ParkingFloor {
      -floorNumber
      -spots
      +findAvailableSpot(vehicle)
      +getAvailability()
    }
    class ParkingSpot {
      -spotId
      -spotType
      -isOccupied
      +canFit(vehicle)
      +park(vehicle)
      +release()
    }
    class Vehicle {
      -registrationNumber
      -type
    }
    class ParkingTicket {
      -ticketId
      -vehicle
      -spot
      -entryTime
      -status
    }
    class ParkingFeeCalculator {
      +calculate(ticket, exitTime)
    }
    ParkingLot "1" o-- "*" ParkingFloor
    ParkingFloor "1" *-- "*" ParkingSpot
    ParkingSpot "0..1" --> "0..1" Vehicle : occupies
    ParkingTicket --> Vehicle
    ParkingTicket --> ParkingSpot
    ParkingLot ..> ParkingTicket : creates
    ParkingLot ..> ParkingFeeCalculator : uses
```

**Design questions to answer before implementation**

1. Which class owns the responsibility for finding an available spot?
2. Should `ParkingTicket` calculate fees, or should a separate calculator do it?
3. Which object should validate whether a vehicle fits a spot?
4. Who is allowed to mark a spot occupied or release it?
5. How will you prevent duplicate active tickets or double parking?

---

## 7 · Edge Cases

Your implementation must handle these cases safely.

- [ ] No compatible spot is available.
- [ ] Parking lot is full.
- [ ] Unknown vehicle type is supplied.
- [ ] Unknown ticket ID is used at exit.
- [ ] Ticket is already completed.
- [ ] Same ticket is used to exit twice.
- [ ] A spot is assigned to more than one vehicle.
- [ ] Vehicle is too large for the available spot.
- [ ] Ticket is not created when allocation fails.
- [ ] Released spot becomes available for another compatible vehicle.
- [ ] Exit timestamp is earlier than entry timestamp.
- [ ] Payment or exit validation fails without corrupting session state.

For every failure, return or report a clear error. Avoid partially updating the parking lot.

---

## 8 · Acceptance Checklist

The case study is complete when:

- [ ] Multiple floors can be initialized.
- [ ] Each floor can contain different spot types.
- [ ] Motorcycle can use motorcycle, car, or truck spots.
- [ ] Car can use car or truck spots, but not motorcycle spots.
- [ ] Truck can use only truck spots.
- [ ] Allocation follows floor and spot ordering.
- [ ] Successful entry occupies exactly one spot.
- [ ] Successful entry returns a unique ticket.
- [ ] Failed entry creates no ticket and occupies no spot.
- [ ] Fees follow rates and rounding rules.
- [ ] Valid exit completes the parking session.
- [ ] Completed exit releases the spot.
- [ ] Invalid and repeated exits are rejected safely.
- [ ] Availability is correct by floor and type.
- [ ] Tests do not depend on real elapsed time.

---

## 9 · Test Scenarios

|  #  | Scenario                                      | Expected result                                     |
| :-: | --------------------------------------------- | --------------------------------------------------- |
| 01  | Park a motorcycle in an empty lot             | First compatible spot is assigned.                  |
| 02  | Park a car                                    | First available car-or-larger spot is assigned.     |
| 03  | Park a truck                                  | A truck spot is assigned.                           |
| 04  | Fill all compatible spots                     | Next request without a compatible spot is rejected. |
| 05  | Car arrives when only motorcycle spots remain | Request is rejected.                                |
| 06  | Exit with a valid active ticket               | Fee calculated; spot released.                      |
| 07  | Exit with an unknown ticket                   | Clear error; state unchanged.                       |
| 08  | Exit with a completed ticket                  | Repeated exit rejected.                             |
| 09  | Park after a spot is released                 | Released spot can be reused.                        |
| 10  | Check availability after entry/exit           | Counts reflect current state.                       |
| 11  | Stay for 20 minutes                           | One hour is charged.                                |
| 12  | Stay for 1 hour 10 minutes                    | Two hours are charged.                              |

---

## 10 · Implementation Roadmap

Complete one phase at a time. Do not start by writing every class at once.

```mermaid
flowchart TD
    A["1. Requirement analysis"] --> B["2. Class design"]
    B --> C["3. Core entities"]
    C --> D["4. Vehicle entry + allocation"]
    D --> E["5. Ticket + exit flow"]
    E --> F["6. Fee calculation"]
    F --> G["7. Availability"]
    G --> H["8. Edge-case testing"]
    H --> I(["9. Interview review"])
```

| Phase | Deliverable                                                     |
| :---: | --------------------------------------------------------------- |
|   1   | Identify entities, responsibilities, and assumptions.           |
|   2   | Define class relationships and public methods.                  |
|   3   | Implement vehicles, spots, floors, and parking lot.             |
|   4   | Implement compatibility, allocation, and ticket creation.       |
|   5   | Implement ticket validation, fee calculation, and spot release. |
|   6   | Implement floor-wise and type-wise availability.                |
|   7   | Test normal flows, edge cases, and state consistency.           |
|   8   | Explain trade-offs, SOLID principles, and extensions.           |

---

## 11 · Out of Scope for Version 1

Do **not** implement these unless they are introduced as a later extension:

- Multiple entrances and exits
- Reservations or advance booking
- Monthly subscriptions or parking passes
- Time-of-day pricing
- Electric vehicle charging
- Accessible parking rules
- Database persistence
- Distributed/concurrent requests
- Real payment gateway integration
- License plate recognition

Start with an in-memory implementation.

---

## ✅ Final Instructions

**Do not copy a ready-made solution.**

First identify the classes and explain which class owns each responsibility. Then implement one phase at a time.

The objective is not only to make the code work. Build a design that is:

- **Understandable** — clear class responsibilities
- **Testable** — predictable behavior and controllable time
- **Extensible** — new floors and spot types should not require rewriting everything
- **Consistent** — failed operations must not corrupt state
- **Explainable** — you can defend your design decisions in an interview

<div align="center">

### Your first deliverable

**Requirement analysis + class responsibilities**

_No code yet. Think like an LLD engineer._

</div>
