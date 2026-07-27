/** ID generation boundary so services do not depend on a specific ULID implementation. */
export interface IdGenerator {
  generate(prefix: string): string;
}

