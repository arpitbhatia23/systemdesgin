import { splitType } from "./enum.js";
import { Split } from "./Splits.js";
import type { User } from "./user.js";

export interface SplitInput {
  amount: number;
  participants: User[];
  values?: number[] | undefined;
}
interface strategy {
  calculateSplit(input: SplitInput): Split[];
}

function validateInput(amount: number, participants: User[]): void {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid expense amount");
  }

  if (participants.length === 0) {
    throw new Error("Participants cannot be empty");
  }

  const uniqueUsers = new Set(participants.map((user) => user.id));

  if (uniqueUsers.size !== participants.length) {
    throw new Error("Duplicate participants");
  }
}
export class PercentageSplitStrategy implements strategy {
  public calculateSplit({ amount, participants, values }: SplitInput): Split[] {
    validateInput(amount, participants);

    if (!values || values.length !== participants.length) {
      throw new Error("Invalid percentages");
    }

    if (
      values.some(
        (value) => !Number.isInteger(value) || value < 0 || value > 100,
      )
    ) {
      throw new Error("Invalid percentage");
    }

    const total = values.reduce((sum, value) => sum + value, 0);

    if (total !== 100) {
      throw new Error("Percentages must equal 100");
    }

    const shares = values.map((percentage, index) => {
      const product = BigInt(amount) * BigInt(percentage);

      return {
        index,
        amount: Number(product / 100n),
        remainder: Number(product % 100n),
      };
    });

    const allocated = shares.reduce((sum, share) => sum + share.amount, 0);

    const remaining = amount - allocated;

    // Distribute remaining paise by largest remainder
    const sorted = [...shares].sort((a, b) => b.remainder - a.remainder);

    for (let i = 0; i < remaining; i++) {
      sorted[i]!.amount++;
    }

    return shares.map((share) => {
      return new Split(participants[share.index]!, share.amount);
    });
  }
}
export class ExactSplitStrategy implements strategy {
  public calculateSplit({ amount, participants, values }: SplitInput): Split[] {
    validateInput(amount, participants);

    if (!values || values.length !== participants.length) {
      throw new Error("Invalid split values");
    }

    if (values.some((value) => !Number.isSafeInteger(value) || value < 0)) {
      throw new Error("Invalid split amount");
    }

    const total = values.reduce((sum, value) => sum + value, 0);

    if (total !== amount) {
      throw new Error("Split amounts must equal total amount");
    }

    return participants.map((user, index) => {
      return new Split(user, values[index]!);
    });
  }
}
export class EqualSplitStrategy implements strategy {
  public calculateSplit({ amount, participants }: SplitInput): Split[] {
    validateInput(amount, participants);

    const share = Math.floor(amount / participants.length);
    const remainder = amount % participants.length;

    return participants.map((user, index) => {
      return new Split(user, share + (index < remainder ? 1 : 0));
    });
  }
}

export class SplitStrategyFactory {
  private static readonly methods: Record<splitType, new () => strategy> = {
    [splitType.Equal]: EqualSplitStrategy,
    [splitType.Exact]: ExactSplitStrategy,
    [splitType.Percentage]: PercentageSplitStrategy,
  };

  public static getStrategy(type: splitType): strategy {
    const Strategy = this.methods[type];

    if (!Strategy) {
      throw new Error(`Invalid split type: ${type}`);
    }

    return new Strategy();
  }
}
