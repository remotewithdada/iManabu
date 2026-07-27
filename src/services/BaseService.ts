import { NotImplementedError } from "../errors";

/** Shared implementation boundary for contract-only domain services. */
export abstract class BaseService {
  /** Raises the standard error used until a future task implements an operation. */
  protected pending(operation: string): never {
    throw new NotImplementedError(operation);
  }
}
