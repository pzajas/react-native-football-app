export class Rate {
  constructor(
    public readonly code: string,
    public readonly value: number,
  ) {}

  equals(other: Rate): boolean {
    return other.code === this.code;
  }

  static readonly S = new Rate('S', 5);
  static readonly A = new Rate('A', 4);
  static readonly B = new Rate('B', 3);
  static readonly C = new Rate('C', 2);
  static readonly D = new Rate('D', 1);

  /**
   * Returns an array of all Rate objects with their respective codes and values
   *
   * @returns Array of Rate objects
   */
  static all(): Rate[] {
    return [Rate.S, Rate.A, Rate.B, Rate.C, Rate.D];
  }

  /**
   * Cycles to the next rate in the predefined cycle
   *
   * @param rate Current rate code or Rate object
   * @returns The next Rate in the cycle
   */
  static next(rate: string | Rate): Rate {
    const code = typeof rate === 'string' ? rate : rate.code;
    const currentIndex = this.all().findIndex((r) => r.code === code);
    if (currentIndex === -1) return Rate.A;

    return this.all()[(currentIndex + 1) % this.all().length];
  }

  /**
   * Normalizes a raw rate value to a valid Rate object
   *
   * @param raw Any input that might represent a rate
   * @returns A valid Rate object
   */
  static normalize(raw: any): Rate {
    if (raw instanceof Rate) {
      return raw;
    }

    if (raw && typeof raw === 'object' && 'code' in raw) {
      const foundRate = this.all().find((r) => r.code === raw.code);
      if (foundRate) return foundRate;
    }

    if (typeof raw === 'string') {
      // Check for exact code matches
      const exactMatch = this.all().find((r) => r.code === raw);
      if (exactMatch) return exactMatch;
    }

    if (typeof raw === 'number') {
      // Find the rate with matching value
      const valueMatch = this.all().find((r) => r.value === raw);
      if (valueMatch) return valueMatch;
    }

    // Default to 'A' rate if no match is found
    return Rate.A;
  }
}
