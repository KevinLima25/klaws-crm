import type {
  CustomerAuthorizationService,
  CustomerRepository,
  CustomerSearchInput,
} from "./contracts";

export class SearchCustomers {
  constructor(private readonly repository: CustomerRepository) {}

  execute(input: CustomerSearchInput) {
    return this.repository.search(input);
  }
}

export class GetCustomer {
  constructor(
    private readonly repository: CustomerRepository,
    private readonly authorization: CustomerAuthorizationService,
  ) {}

  async execute(actorEmployeeId: string, customerId: string) {
    await this.authorization.assertMayReadCustomer(actorEmployeeId, customerId);
    return this.repository.getById(customerId);
  }
}
