import { UnknownError } from "../errors";
/** Shared TODO mechanism for architecture-only service skeletons. */
export abstract class BaseService {
  protected pending(operation: string): never {
    throw new UnknownError(`TODO: implement ${operation} in a future portal task`);
  }
}
