export class Role {
  constructor(
    public readonly code: string,
    public readonly name: string,
  ) {}

  equals(other: Role): boolean {
    return other.code === this.code;
  }

  static readonly GK = new Role('GK', 'Goalkeeper');
  static readonly ST = new Role('ST', 'Striker');
  static readonly DF = new Role('DF', 'Defender');
  static readonly PM = new Role('PM', 'Playmaker');
  static readonly AN = new Role('AN', 'Any');

  /**
   * Returns an array of all Role objects
   *
   * @returns Array of Role objects
   */
  static all(): Role[] {
    return [Role.GK, Role.ST, Role.DF, Role.PM, Role.AN];
  }

  /**
   * Cycles to the next role in the predefined cycle
   *
   * @param role Current role code or Role object
   * @returns The next Role in the cycle
   */
  static next(role: string | Role): Role {
    const code = typeof role === 'string' ? role : role.code;
    const currentIndex = this.all().findIndex((r) => r.code === code);
    if (currentIndex === -1) return Role.AN;

    return this.all()[(currentIndex + 1) % this.all().length];
  }

  /**
   * Normalizes a raw role value to a valid Role object
   *
   * @param raw Any input that might represent a role
   * @returns A valid Role object
   */
  static normalize(raw: any): Role {
    if (raw instanceof Role) {
      return raw;
    }

    if (raw && typeof raw === 'object' && 'code' in raw) {
      const foundRole = this.all().find((r) => r.code === raw.code);
      if (foundRole) return foundRole;
    }

    if (typeof raw === 'string') {
      // Check for exact code matches
      const exactMatch = this.all().find((r) => r.code === raw);
      if (exactMatch) return exactMatch;

      // Check for long name matches (case insensitive)
      const rawLower = raw.toLowerCase();
      const longNameMatch = this.all().find((r) => r.name.toLowerCase() === rawLower);
      if (longNameMatch) return longNameMatch;
    }

    // Default to 'AN' role if no match is found
    return Role.AN;
  }
}
