
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model VetxClient
 * 
 */
export type VetxClient = $Result.DefaultSelection<Prisma.$VetxClientPayload>
/**
 * Model VetxSystemUser
 * 
 */
export type VetxSystemUser = $Result.DefaultSelection<Prisma.$VetxSystemUserPayload>
/**
 * Model VetxUser
 * 
 */
export type VetxUser = $Result.DefaultSelection<Prisma.$VetxUserPayload>
/**
 * Model DocumentRequirement
 * 
 */
export type DocumentRequirement = $Result.DefaultSelection<Prisma.$DocumentRequirementPayload>
/**
 * Model VerificationTier
 * 
 */
export type VerificationTier = $Result.DefaultSelection<Prisma.$VerificationTierPayload>
/**
 * Model DocumentRequirementTierLevel
 * 
 */
export type DocumentRequirementTierLevel = $Result.DefaultSelection<Prisma.$DocumentRequirementTierLevelPayload>
/**
 * Model WebhookEndpoint
 * 
 */
export type WebhookEndpoint = $Result.DefaultSelection<Prisma.$WebhookEndpointPayload>
/**
 * Model WebhookDelivery
 * 
 */
export type WebhookDelivery = $Result.DefaultSelection<Prisma.$WebhookDeliveryPayload>
/**
 * Model KycCase
 * 
 */
export type KycCase = $Result.DefaultSelection<Prisma.$KycCasePayload>
/**
 * Model KycWebhookEvent
 * 
 */
export type KycWebhookEvent = $Result.DefaultSelection<Prisma.$KycWebhookEventPayload>
/**
 * Model KycCaseDocument
 * 
 */
export type KycCaseDocument = $Result.DefaultSelection<Prisma.$KycCaseDocumentPayload>
/**
 * Model KycCaseDecision
 * 
 */
export type KycCaseDecision = $Result.DefaultSelection<Prisma.$KycCaseDecisionPayload>

/**
 * Enums
 */
export namespace $Enums {
  export const VetxClientType: {
  INTERNAL: 'INTERNAL',
  EXTERNAL: 'EXTERNAL'
};

export type VetxClientType = (typeof VetxClientType)[keyof typeof VetxClientType]


export const VetxUserRole: {
  ADMIN: 'ADMIN',
  VIEWER: 'VIEWER'
};

export type VetxUserRole = (typeof VetxUserRole)[keyof typeof VetxUserRole]


export const VetxUserStatus: {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE'
};

export type VetxUserStatus = (typeof VetxUserStatus)[keyof typeof VetxUserStatus]


export const KybEntityType: {
  INDIVIDUAL: 'INDIVIDUAL',
  SOLE_TRADER: 'SOLE_TRADER',
  COMPANY: 'COMPANY',
  TRUST: 'TRUST',
  PARTNERSHIP: 'PARTNERSHIP'
};

export type KybEntityType = (typeof KybEntityType)[keyof typeof KybEntityType]


export const KycDocumentType: {
  ID_OR_PASSPORT: 'ID_OR_PASSPORT',
  RESIDENT_WORK_PERMIT: 'RESIDENT_WORK_PERMIT',
  TRADERS_LICENSE: 'TRADERS_LICENSE',
  TAX_CLEARANCE: 'TAX_CLEARANCE',
  BANK_STATEMENTS: 'BANK_STATEMENTS',
  PROOF_OF_TRADING_ADDRESS: 'PROOF_OF_TRADING_ADDRESS',
  PROOF_OF_RESIDENTIAL_ADDRESS: 'PROOF_OF_RESIDENTIAL_ADDRESS',
  COMPANY_EXTRACT: 'COMPANY_EXTRACT',
  CERTIFICATE_OF_INCORPORATION: 'CERTIFICATE_OF_INCORPORATION',
  BOARD_RESOLUTION: 'BOARD_RESOLUTION',
  TRUST_DEED: 'TRUST_DEED',
  TRUSTEE_RESOLUTION: 'TRUSTEE_RESOLUTION',
  PARTNERSHIP_AGREEMENT: 'PARTNERSHIP_AGREEMENT',
  SELFIE: 'SELFIE',
  PROOF_OF_INCOME: 'PROOF_OF_INCOME'
};

export type KycDocumentType = (typeof KycDocumentType)[keyof typeof KycDocumentType]


export const RequirementLevel: {
  NOT_REQUIRED: 'NOT_REQUIRED',
  OPTIONAL: 'OPTIONAL',
  MANDATORY_NON_BLOCKING: 'MANDATORY_NON_BLOCKING',
  MANDATORY_BLOCKING: 'MANDATORY_BLOCKING'
};

export type RequirementLevel = (typeof RequirementLevel)[keyof typeof RequirementLevel]


export const WebhookDeliveryStatus: {
  PENDING: 'PENDING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED'
};

export type WebhookDeliveryStatus = (typeof WebhookDeliveryStatus)[keyof typeof WebhookDeliveryStatus]


export const KycSubjectType: {
  INDIVIDUAL: 'INDIVIDUAL',
  BUSINESS: 'BUSINESS'
};

export type KycSubjectType = (typeof KycSubjectType)[keyof typeof KycSubjectType]


export const KycVerificationType: {
  IDENTITY: 'IDENTITY',
  DOCUMENT: 'DOCUMENT',
  LIVENESS: 'LIVENESS',
  AML_SCREENING: 'AML_SCREENING',
  ADDRESS: 'ADDRESS',
  BUSINESS_VERIFICATION: 'BUSINESS_VERIFICATION'
};

export type KycVerificationType = (typeof KycVerificationType)[keyof typeof KycVerificationType]


export const KycCaseStatus: {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  IN_REVIEW: 'IN_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED'
};

export type KycCaseStatus = (typeof KycCaseStatus)[keyof typeof KycCaseStatus]


export const KycDecisionStatus: {
  UNKNOWN: 'UNKNOWN',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  MANUAL_REVIEW: 'MANUAL_REVIEW'
};

export type KycDecisionStatus = (typeof KycDecisionStatus)[keyof typeof KycDecisionStatus]


export const DocumentStatus: {
  REQUIRED: 'REQUIRED',
  SUBMITTED: 'SUBMITTED',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED'
};

export type DocumentStatus = (typeof DocumentStatus)[keyof typeof DocumentStatus]


export const DecisionActorType: {
  CLIENT_API: 'CLIENT_API',
  CLIENT_USER: 'CLIENT_USER',
  STAFF: 'STAFF',
  SYSTEM: 'SYSTEM'
};

export type DecisionActorType = (typeof DecisionActorType)[keyof typeof DecisionActorType]

}

export type VetxClientType = $Enums.VetxClientType

export const VetxClientType: typeof $Enums.VetxClientType

export type VetxUserRole = $Enums.VetxUserRole

export const VetxUserRole: typeof $Enums.VetxUserRole

export type VetxUserStatus = $Enums.VetxUserStatus

export const VetxUserStatus: typeof $Enums.VetxUserStatus

export type KybEntityType = $Enums.KybEntityType

export const KybEntityType: typeof $Enums.KybEntityType

export type KycDocumentType = $Enums.KycDocumentType

export const KycDocumentType: typeof $Enums.KycDocumentType

export type RequirementLevel = $Enums.RequirementLevel

export const RequirementLevel: typeof $Enums.RequirementLevel

export type WebhookDeliveryStatus = $Enums.WebhookDeliveryStatus

export const WebhookDeliveryStatus: typeof $Enums.WebhookDeliveryStatus

export type KycSubjectType = $Enums.KycSubjectType

export const KycSubjectType: typeof $Enums.KycSubjectType

export type KycVerificationType = $Enums.KycVerificationType

export const KycVerificationType: typeof $Enums.KycVerificationType

export type KycCaseStatus = $Enums.KycCaseStatus

export const KycCaseStatus: typeof $Enums.KycCaseStatus

export type KycDecisionStatus = $Enums.KycDecisionStatus

export const KycDecisionStatus: typeof $Enums.KycDecisionStatus

export type DocumentStatus = $Enums.DocumentStatus

export const DocumentStatus: typeof $Enums.DocumentStatus

export type DecisionActorType = $Enums.DecisionActorType

export const DecisionActorType: typeof $Enums.DecisionActorType

/**
 * ##  Prisma Client ʲˢ
 * 
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more VetxClients
 * const vetxClients = await prisma.vetxClient.findMany()
 * ```
 *
 * 
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   * 
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more VetxClients
   * const vetxClients = await prisma.vetxClient.findMany()
   * ```
   *
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): void;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

  /**
   * Add a middleware
   * @deprecated since 4.16.0. For new code, prefer client extensions instead.
   * @see https://pris.ly/d/extensions
   */
  $use(cb: Prisma.Middleware): void

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb, ExtArgs>

      /**
   * `prisma.vetxClient`: Exposes CRUD operations for the **VetxClient** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more VetxClients
    * const vetxClients = await prisma.vetxClient.findMany()
    * ```
    */
  get vetxClient(): Prisma.VetxClientDelegate<ExtArgs>;

  /**
   * `prisma.vetxSystemUser`: Exposes CRUD operations for the **VetxSystemUser** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more VetxSystemUsers
    * const vetxSystemUsers = await prisma.vetxSystemUser.findMany()
    * ```
    */
  get vetxSystemUser(): Prisma.VetxSystemUserDelegate<ExtArgs>;

  /**
   * `prisma.vetxUser`: Exposes CRUD operations for the **VetxUser** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more VetxUsers
    * const vetxUsers = await prisma.vetxUser.findMany()
    * ```
    */
  get vetxUser(): Prisma.VetxUserDelegate<ExtArgs>;

  /**
   * `prisma.documentRequirement`: Exposes CRUD operations for the **DocumentRequirement** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more DocumentRequirements
    * const documentRequirements = await prisma.documentRequirement.findMany()
    * ```
    */
  get documentRequirement(): Prisma.DocumentRequirementDelegate<ExtArgs>;

  /**
   * `prisma.verificationTier`: Exposes CRUD operations for the **VerificationTier** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more VerificationTiers
    * const verificationTiers = await prisma.verificationTier.findMany()
    * ```
    */
  get verificationTier(): Prisma.VerificationTierDelegate<ExtArgs>;

  /**
   * `prisma.documentRequirementTierLevel`: Exposes CRUD operations for the **DocumentRequirementTierLevel** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more DocumentRequirementTierLevels
    * const documentRequirementTierLevels = await prisma.documentRequirementTierLevel.findMany()
    * ```
    */
  get documentRequirementTierLevel(): Prisma.DocumentRequirementTierLevelDelegate<ExtArgs>;

  /**
   * `prisma.webhookEndpoint`: Exposes CRUD operations for the **WebhookEndpoint** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more WebhookEndpoints
    * const webhookEndpoints = await prisma.webhookEndpoint.findMany()
    * ```
    */
  get webhookEndpoint(): Prisma.WebhookEndpointDelegate<ExtArgs>;

  /**
   * `prisma.webhookDelivery`: Exposes CRUD operations for the **WebhookDelivery** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more WebhookDeliveries
    * const webhookDeliveries = await prisma.webhookDelivery.findMany()
    * ```
    */
  get webhookDelivery(): Prisma.WebhookDeliveryDelegate<ExtArgs>;

  /**
   * `prisma.kycCase`: Exposes CRUD operations for the **KycCase** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more KycCases
    * const kycCases = await prisma.kycCase.findMany()
    * ```
    */
  get kycCase(): Prisma.KycCaseDelegate<ExtArgs>;

  /**
   * `prisma.kycWebhookEvent`: Exposes CRUD operations for the **KycWebhookEvent** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more KycWebhookEvents
    * const kycWebhookEvents = await prisma.kycWebhookEvent.findMany()
    * ```
    */
  get kycWebhookEvent(): Prisma.KycWebhookEventDelegate<ExtArgs>;

  /**
   * `prisma.kycCaseDocument`: Exposes CRUD operations for the **KycCaseDocument** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more KycCaseDocuments
    * const kycCaseDocuments = await prisma.kycCaseDocument.findMany()
    * ```
    */
  get kycCaseDocument(): Prisma.KycCaseDocumentDelegate<ExtArgs>;

  /**
   * `prisma.kycCaseDecision`: Exposes CRUD operations for the **KycCaseDecision** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more KycCaseDecisions
    * const kycCaseDecisions = await prisma.kycCaseDecision.findMany()
    * ```
    */
  get kycCaseDecision(): Prisma.KycCaseDecisionDelegate<ExtArgs>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError
  export import NotFoundError = runtime.NotFoundError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics 
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 5.22.0
   * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion 

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? K : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    VetxClient: 'VetxClient',
    VetxSystemUser: 'VetxSystemUser',
    VetxUser: 'VetxUser',
    DocumentRequirement: 'DocumentRequirement',
    VerificationTier: 'VerificationTier',
    DocumentRequirementTierLevel: 'DocumentRequirementTierLevel',
    WebhookEndpoint: 'WebhookEndpoint',
    WebhookDelivery: 'WebhookDelivery',
    KycCase: 'KycCase',
    KycWebhookEvent: 'KycWebhookEvent',
    KycCaseDocument: 'KycCaseDocument',
    KycCaseDecision: 'KycCaseDecision'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb extends $Utils.Fn<{extArgs: $Extensions.InternalArgs, clientOptions: PrismaClientOptions }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], this['params']['clientOptions']>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, ClientOptions = {}> = {
    meta: {
      modelProps: "vetxClient" | "vetxSystemUser" | "vetxUser" | "documentRequirement" | "verificationTier" | "documentRequirementTierLevel" | "webhookEndpoint" | "webhookDelivery" | "kycCase" | "kycWebhookEvent" | "kycCaseDocument" | "kycCaseDecision"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      VetxClient: {
        payload: Prisma.$VetxClientPayload<ExtArgs>
        fields: Prisma.VetxClientFieldRefs
        operations: {
          findUnique: {
            args: Prisma.VetxClientFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.VetxClientFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>
          }
          findFirst: {
            args: Prisma.VetxClientFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.VetxClientFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>
          }
          findMany: {
            args: Prisma.VetxClientFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>[]
          }
          create: {
            args: Prisma.VetxClientCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>
          }
          createMany: {
            args: Prisma.VetxClientCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.VetxClientCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>[]
          }
          delete: {
            args: Prisma.VetxClientDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>
          }
          update: {
            args: Prisma.VetxClientUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>
          }
          deleteMany: {
            args: Prisma.VetxClientDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.VetxClientUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.VetxClientUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxClientPayload>
          }
          aggregate: {
            args: Prisma.VetxClientAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateVetxClient>
          }
          groupBy: {
            args: Prisma.VetxClientGroupByArgs<ExtArgs>
            result: $Utils.Optional<VetxClientGroupByOutputType>[]
          }
          count: {
            args: Prisma.VetxClientCountArgs<ExtArgs>
            result: $Utils.Optional<VetxClientCountAggregateOutputType> | number
          }
        }
      }
      VetxSystemUser: {
        payload: Prisma.$VetxSystemUserPayload<ExtArgs>
        fields: Prisma.VetxSystemUserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.VetxSystemUserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.VetxSystemUserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>
          }
          findFirst: {
            args: Prisma.VetxSystemUserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.VetxSystemUserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>
          }
          findMany: {
            args: Prisma.VetxSystemUserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>[]
          }
          create: {
            args: Prisma.VetxSystemUserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>
          }
          createMany: {
            args: Prisma.VetxSystemUserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.VetxSystemUserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>[]
          }
          delete: {
            args: Prisma.VetxSystemUserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>
          }
          update: {
            args: Prisma.VetxSystemUserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>
          }
          deleteMany: {
            args: Prisma.VetxSystemUserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.VetxSystemUserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.VetxSystemUserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxSystemUserPayload>
          }
          aggregate: {
            args: Prisma.VetxSystemUserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateVetxSystemUser>
          }
          groupBy: {
            args: Prisma.VetxSystemUserGroupByArgs<ExtArgs>
            result: $Utils.Optional<VetxSystemUserGroupByOutputType>[]
          }
          count: {
            args: Prisma.VetxSystemUserCountArgs<ExtArgs>
            result: $Utils.Optional<VetxSystemUserCountAggregateOutputType> | number
          }
        }
      }
      VetxUser: {
        payload: Prisma.$VetxUserPayload<ExtArgs>
        fields: Prisma.VetxUserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.VetxUserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.VetxUserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>
          }
          findFirst: {
            args: Prisma.VetxUserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.VetxUserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>
          }
          findMany: {
            args: Prisma.VetxUserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>[]
          }
          create: {
            args: Prisma.VetxUserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>
          }
          createMany: {
            args: Prisma.VetxUserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.VetxUserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>[]
          }
          delete: {
            args: Prisma.VetxUserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>
          }
          update: {
            args: Prisma.VetxUserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>
          }
          deleteMany: {
            args: Prisma.VetxUserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.VetxUserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.VetxUserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VetxUserPayload>
          }
          aggregate: {
            args: Prisma.VetxUserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateVetxUser>
          }
          groupBy: {
            args: Prisma.VetxUserGroupByArgs<ExtArgs>
            result: $Utils.Optional<VetxUserGroupByOutputType>[]
          }
          count: {
            args: Prisma.VetxUserCountArgs<ExtArgs>
            result: $Utils.Optional<VetxUserCountAggregateOutputType> | number
          }
        }
      }
      DocumentRequirement: {
        payload: Prisma.$DocumentRequirementPayload<ExtArgs>
        fields: Prisma.DocumentRequirementFieldRefs
        operations: {
          findUnique: {
            args: Prisma.DocumentRequirementFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.DocumentRequirementFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>
          }
          findFirst: {
            args: Prisma.DocumentRequirementFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.DocumentRequirementFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>
          }
          findMany: {
            args: Prisma.DocumentRequirementFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>[]
          }
          create: {
            args: Prisma.DocumentRequirementCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>
          }
          createMany: {
            args: Prisma.DocumentRequirementCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.DocumentRequirementCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>[]
          }
          delete: {
            args: Prisma.DocumentRequirementDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>
          }
          update: {
            args: Prisma.DocumentRequirementUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>
          }
          deleteMany: {
            args: Prisma.DocumentRequirementDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.DocumentRequirementUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.DocumentRequirementUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementPayload>
          }
          aggregate: {
            args: Prisma.DocumentRequirementAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateDocumentRequirement>
          }
          groupBy: {
            args: Prisma.DocumentRequirementGroupByArgs<ExtArgs>
            result: $Utils.Optional<DocumentRequirementGroupByOutputType>[]
          }
          count: {
            args: Prisma.DocumentRequirementCountArgs<ExtArgs>
            result: $Utils.Optional<DocumentRequirementCountAggregateOutputType> | number
          }
        }
      }
      VerificationTier: {
        payload: Prisma.$VerificationTierPayload<ExtArgs>
        fields: Prisma.VerificationTierFieldRefs
        operations: {
          findUnique: {
            args: Prisma.VerificationTierFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.VerificationTierFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>
          }
          findFirst: {
            args: Prisma.VerificationTierFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.VerificationTierFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>
          }
          findMany: {
            args: Prisma.VerificationTierFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>[]
          }
          create: {
            args: Prisma.VerificationTierCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>
          }
          createMany: {
            args: Prisma.VerificationTierCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.VerificationTierCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>[]
          }
          delete: {
            args: Prisma.VerificationTierDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>
          }
          update: {
            args: Prisma.VerificationTierUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>
          }
          deleteMany: {
            args: Prisma.VerificationTierDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.VerificationTierUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.VerificationTierUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$VerificationTierPayload>
          }
          aggregate: {
            args: Prisma.VerificationTierAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateVerificationTier>
          }
          groupBy: {
            args: Prisma.VerificationTierGroupByArgs<ExtArgs>
            result: $Utils.Optional<VerificationTierGroupByOutputType>[]
          }
          count: {
            args: Prisma.VerificationTierCountArgs<ExtArgs>
            result: $Utils.Optional<VerificationTierCountAggregateOutputType> | number
          }
        }
      }
      DocumentRequirementTierLevel: {
        payload: Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>
        fields: Prisma.DocumentRequirementTierLevelFieldRefs
        operations: {
          findUnique: {
            args: Prisma.DocumentRequirementTierLevelFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.DocumentRequirementTierLevelFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>
          }
          findFirst: {
            args: Prisma.DocumentRequirementTierLevelFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.DocumentRequirementTierLevelFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>
          }
          findMany: {
            args: Prisma.DocumentRequirementTierLevelFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>[]
          }
          create: {
            args: Prisma.DocumentRequirementTierLevelCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>
          }
          createMany: {
            args: Prisma.DocumentRequirementTierLevelCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.DocumentRequirementTierLevelCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>[]
          }
          delete: {
            args: Prisma.DocumentRequirementTierLevelDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>
          }
          update: {
            args: Prisma.DocumentRequirementTierLevelUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>
          }
          deleteMany: {
            args: Prisma.DocumentRequirementTierLevelDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.DocumentRequirementTierLevelUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.DocumentRequirementTierLevelUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DocumentRequirementTierLevelPayload>
          }
          aggregate: {
            args: Prisma.DocumentRequirementTierLevelAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateDocumentRequirementTierLevel>
          }
          groupBy: {
            args: Prisma.DocumentRequirementTierLevelGroupByArgs<ExtArgs>
            result: $Utils.Optional<DocumentRequirementTierLevelGroupByOutputType>[]
          }
          count: {
            args: Prisma.DocumentRequirementTierLevelCountArgs<ExtArgs>
            result: $Utils.Optional<DocumentRequirementTierLevelCountAggregateOutputType> | number
          }
        }
      }
      WebhookEndpoint: {
        payload: Prisma.$WebhookEndpointPayload<ExtArgs>
        fields: Prisma.WebhookEndpointFieldRefs
        operations: {
          findUnique: {
            args: Prisma.WebhookEndpointFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.WebhookEndpointFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>
          }
          findFirst: {
            args: Prisma.WebhookEndpointFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.WebhookEndpointFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>
          }
          findMany: {
            args: Prisma.WebhookEndpointFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>[]
          }
          create: {
            args: Prisma.WebhookEndpointCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>
          }
          createMany: {
            args: Prisma.WebhookEndpointCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.WebhookEndpointCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>[]
          }
          delete: {
            args: Prisma.WebhookEndpointDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>
          }
          update: {
            args: Prisma.WebhookEndpointUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>
          }
          deleteMany: {
            args: Prisma.WebhookEndpointDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.WebhookEndpointUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.WebhookEndpointUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookEndpointPayload>
          }
          aggregate: {
            args: Prisma.WebhookEndpointAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateWebhookEndpoint>
          }
          groupBy: {
            args: Prisma.WebhookEndpointGroupByArgs<ExtArgs>
            result: $Utils.Optional<WebhookEndpointGroupByOutputType>[]
          }
          count: {
            args: Prisma.WebhookEndpointCountArgs<ExtArgs>
            result: $Utils.Optional<WebhookEndpointCountAggregateOutputType> | number
          }
        }
      }
      WebhookDelivery: {
        payload: Prisma.$WebhookDeliveryPayload<ExtArgs>
        fields: Prisma.WebhookDeliveryFieldRefs
        operations: {
          findUnique: {
            args: Prisma.WebhookDeliveryFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.WebhookDeliveryFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>
          }
          findFirst: {
            args: Prisma.WebhookDeliveryFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.WebhookDeliveryFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>
          }
          findMany: {
            args: Prisma.WebhookDeliveryFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>[]
          }
          create: {
            args: Prisma.WebhookDeliveryCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>
          }
          createMany: {
            args: Prisma.WebhookDeliveryCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.WebhookDeliveryCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>[]
          }
          delete: {
            args: Prisma.WebhookDeliveryDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>
          }
          update: {
            args: Prisma.WebhookDeliveryUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>
          }
          deleteMany: {
            args: Prisma.WebhookDeliveryDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.WebhookDeliveryUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.WebhookDeliveryUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WebhookDeliveryPayload>
          }
          aggregate: {
            args: Prisma.WebhookDeliveryAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateWebhookDelivery>
          }
          groupBy: {
            args: Prisma.WebhookDeliveryGroupByArgs<ExtArgs>
            result: $Utils.Optional<WebhookDeliveryGroupByOutputType>[]
          }
          count: {
            args: Prisma.WebhookDeliveryCountArgs<ExtArgs>
            result: $Utils.Optional<WebhookDeliveryCountAggregateOutputType> | number
          }
        }
      }
      KycCase: {
        payload: Prisma.$KycCasePayload<ExtArgs>
        fields: Prisma.KycCaseFieldRefs
        operations: {
          findUnique: {
            args: Prisma.KycCaseFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.KycCaseFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>
          }
          findFirst: {
            args: Prisma.KycCaseFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.KycCaseFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>
          }
          findMany: {
            args: Prisma.KycCaseFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>[]
          }
          create: {
            args: Prisma.KycCaseCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>
          }
          createMany: {
            args: Prisma.KycCaseCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.KycCaseCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>[]
          }
          delete: {
            args: Prisma.KycCaseDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>
          }
          update: {
            args: Prisma.KycCaseUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>
          }
          deleteMany: {
            args: Prisma.KycCaseDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.KycCaseUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.KycCaseUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCasePayload>
          }
          aggregate: {
            args: Prisma.KycCaseAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateKycCase>
          }
          groupBy: {
            args: Prisma.KycCaseGroupByArgs<ExtArgs>
            result: $Utils.Optional<KycCaseGroupByOutputType>[]
          }
          count: {
            args: Prisma.KycCaseCountArgs<ExtArgs>
            result: $Utils.Optional<KycCaseCountAggregateOutputType> | number
          }
        }
      }
      KycWebhookEvent: {
        payload: Prisma.$KycWebhookEventPayload<ExtArgs>
        fields: Prisma.KycWebhookEventFieldRefs
        operations: {
          findUnique: {
            args: Prisma.KycWebhookEventFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.KycWebhookEventFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>
          }
          findFirst: {
            args: Prisma.KycWebhookEventFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.KycWebhookEventFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>
          }
          findMany: {
            args: Prisma.KycWebhookEventFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>[]
          }
          create: {
            args: Prisma.KycWebhookEventCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>
          }
          createMany: {
            args: Prisma.KycWebhookEventCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.KycWebhookEventCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>[]
          }
          delete: {
            args: Prisma.KycWebhookEventDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>
          }
          update: {
            args: Prisma.KycWebhookEventUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>
          }
          deleteMany: {
            args: Prisma.KycWebhookEventDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.KycWebhookEventUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.KycWebhookEventUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycWebhookEventPayload>
          }
          aggregate: {
            args: Prisma.KycWebhookEventAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateKycWebhookEvent>
          }
          groupBy: {
            args: Prisma.KycWebhookEventGroupByArgs<ExtArgs>
            result: $Utils.Optional<KycWebhookEventGroupByOutputType>[]
          }
          count: {
            args: Prisma.KycWebhookEventCountArgs<ExtArgs>
            result: $Utils.Optional<KycWebhookEventCountAggregateOutputType> | number
          }
        }
      }
      KycCaseDocument: {
        payload: Prisma.$KycCaseDocumentPayload<ExtArgs>
        fields: Prisma.KycCaseDocumentFieldRefs
        operations: {
          findUnique: {
            args: Prisma.KycCaseDocumentFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.KycCaseDocumentFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>
          }
          findFirst: {
            args: Prisma.KycCaseDocumentFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.KycCaseDocumentFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>
          }
          findMany: {
            args: Prisma.KycCaseDocumentFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>[]
          }
          create: {
            args: Prisma.KycCaseDocumentCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>
          }
          createMany: {
            args: Prisma.KycCaseDocumentCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.KycCaseDocumentCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>[]
          }
          delete: {
            args: Prisma.KycCaseDocumentDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>
          }
          update: {
            args: Prisma.KycCaseDocumentUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>
          }
          deleteMany: {
            args: Prisma.KycCaseDocumentDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.KycCaseDocumentUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.KycCaseDocumentUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDocumentPayload>
          }
          aggregate: {
            args: Prisma.KycCaseDocumentAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateKycCaseDocument>
          }
          groupBy: {
            args: Prisma.KycCaseDocumentGroupByArgs<ExtArgs>
            result: $Utils.Optional<KycCaseDocumentGroupByOutputType>[]
          }
          count: {
            args: Prisma.KycCaseDocumentCountArgs<ExtArgs>
            result: $Utils.Optional<KycCaseDocumentCountAggregateOutputType> | number
          }
        }
      }
      KycCaseDecision: {
        payload: Prisma.$KycCaseDecisionPayload<ExtArgs>
        fields: Prisma.KycCaseDecisionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.KycCaseDecisionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.KycCaseDecisionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>
          }
          findFirst: {
            args: Prisma.KycCaseDecisionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.KycCaseDecisionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>
          }
          findMany: {
            args: Prisma.KycCaseDecisionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>[]
          }
          create: {
            args: Prisma.KycCaseDecisionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>
          }
          createMany: {
            args: Prisma.KycCaseDecisionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.KycCaseDecisionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>[]
          }
          delete: {
            args: Prisma.KycCaseDecisionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>
          }
          update: {
            args: Prisma.KycCaseDecisionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>
          }
          deleteMany: {
            args: Prisma.KycCaseDecisionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.KycCaseDecisionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.KycCaseDecisionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$KycCaseDecisionPayload>
          }
          aggregate: {
            args: Prisma.KycCaseDecisionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateKycCaseDecision>
          }
          groupBy: {
            args: Prisma.KycCaseDecisionGroupByArgs<ExtArgs>
            result: $Utils.Optional<KycCaseDecisionGroupByOutputType>[]
          }
          count: {
            args: Prisma.KycCaseDecisionCountArgs<ExtArgs>
            result: $Utils.Optional<KycCaseDecisionCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Defaults to stdout
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events
     * log: [
     *   { emit: 'stdout', level: 'query' },
     *   { emit: 'stdout', level: 'info' },
     *   { emit: 'stdout', level: 'warn' }
     *   { emit: 'stdout', level: 'error' }
     * ]
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
  }


  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type GetLogType<T extends LogLevel | LogDefinition> = T extends LogDefinition ? T['emit'] extends 'event' ? T['level'] : never : never
  export type GetEvents<T extends any> = T extends Array<LogLevel | LogDefinition> ?
    GetLogType<T[0]> | GetLogType<T[1]> | GetLogType<T[2]> | GetLogType<T[3]>
    : never

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  /**
   * These options are being passed into the middleware as "params"
   */
  export type MiddlewareParams = {
    model?: ModelName
    action: PrismaAction
    args: any
    dataPath: string[]
    runInTransaction: boolean
  }

  /**
   * The `T` type makes sure, that the `return proceed` is not forgotten in the middleware implementation
   */
  export type Middleware<T = any> = (
    params: MiddlewareParams,
    next: (params: MiddlewareParams) => $Utils.JsPromise<T>,
  ) => $Utils.JsPromise<T>

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type VetxClientCountOutputType
   */

  export type VetxClientCountOutputType = {
    kycCases: number
    webhookEndpoints: number
    documentRequirements: number
    users: number
    verificationTiers: number
  }

  export type VetxClientCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCases?: boolean | VetxClientCountOutputTypeCountKycCasesArgs
    webhookEndpoints?: boolean | VetxClientCountOutputTypeCountWebhookEndpointsArgs
    documentRequirements?: boolean | VetxClientCountOutputTypeCountDocumentRequirementsArgs
    users?: boolean | VetxClientCountOutputTypeCountUsersArgs
    verificationTiers?: boolean | VetxClientCountOutputTypeCountVerificationTiersArgs
  }

  // Custom InputTypes
  /**
   * VetxClientCountOutputType without action
   */
  export type VetxClientCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClientCountOutputType
     */
    select?: VetxClientCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * VetxClientCountOutputType without action
   */
  export type VetxClientCountOutputTypeCountKycCasesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseWhereInput
  }

  /**
   * VetxClientCountOutputType without action
   */
  export type VetxClientCountOutputTypeCountWebhookEndpointsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WebhookEndpointWhereInput
  }

  /**
   * VetxClientCountOutputType without action
   */
  export type VetxClientCountOutputTypeCountDocumentRequirementsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: DocumentRequirementWhereInput
  }

  /**
   * VetxClientCountOutputType without action
   */
  export type VetxClientCountOutputTypeCountUsersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: VetxUserWhereInput
  }

  /**
   * VetxClientCountOutputType without action
   */
  export type VetxClientCountOutputTypeCountVerificationTiersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: VerificationTierWhereInput
  }


  /**
   * Count Type DocumentRequirementCountOutputType
   */

  export type DocumentRequirementCountOutputType = {
    tierLevels: number
  }

  export type DocumentRequirementCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    tierLevels?: boolean | DocumentRequirementCountOutputTypeCountTierLevelsArgs
  }

  // Custom InputTypes
  /**
   * DocumentRequirementCountOutputType without action
   */
  export type DocumentRequirementCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementCountOutputType
     */
    select?: DocumentRequirementCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * DocumentRequirementCountOutputType without action
   */
  export type DocumentRequirementCountOutputTypeCountTierLevelsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: DocumentRequirementTierLevelWhereInput
  }


  /**
   * Count Type VerificationTierCountOutputType
   */

  export type VerificationTierCountOutputType = {
    requirementLevels: number
    kycCases: number
  }

  export type VerificationTierCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    requirementLevels?: boolean | VerificationTierCountOutputTypeCountRequirementLevelsArgs
    kycCases?: boolean | VerificationTierCountOutputTypeCountKycCasesArgs
  }

  // Custom InputTypes
  /**
   * VerificationTierCountOutputType without action
   */
  export type VerificationTierCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTierCountOutputType
     */
    select?: VerificationTierCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * VerificationTierCountOutputType without action
   */
  export type VerificationTierCountOutputTypeCountRequirementLevelsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: DocumentRequirementTierLevelWhereInput
  }

  /**
   * VerificationTierCountOutputType without action
   */
  export type VerificationTierCountOutputTypeCountKycCasesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseWhereInput
  }


  /**
   * Count Type WebhookEndpointCountOutputType
   */

  export type WebhookEndpointCountOutputType = {
    deliveries: number
  }

  export type WebhookEndpointCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    deliveries?: boolean | WebhookEndpointCountOutputTypeCountDeliveriesArgs
  }

  // Custom InputTypes
  /**
   * WebhookEndpointCountOutputType without action
   */
  export type WebhookEndpointCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpointCountOutputType
     */
    select?: WebhookEndpointCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * WebhookEndpointCountOutputType without action
   */
  export type WebhookEndpointCountOutputTypeCountDeliveriesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WebhookDeliveryWhereInput
  }


  /**
   * Count Type KycCaseCountOutputType
   */

  export type KycCaseCountOutputType = {
    webhookEvents: number
    documents: number
    decisions: number
  }

  export type KycCaseCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    webhookEvents?: boolean | KycCaseCountOutputTypeCountWebhookEventsArgs
    documents?: boolean | KycCaseCountOutputTypeCountDocumentsArgs
    decisions?: boolean | KycCaseCountOutputTypeCountDecisionsArgs
  }

  // Custom InputTypes
  /**
   * KycCaseCountOutputType without action
   */
  export type KycCaseCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseCountOutputType
     */
    select?: KycCaseCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * KycCaseCountOutputType without action
   */
  export type KycCaseCountOutputTypeCountWebhookEventsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycWebhookEventWhereInput
  }

  /**
   * KycCaseCountOutputType without action
   */
  export type KycCaseCountOutputTypeCountDocumentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseDocumentWhereInput
  }

  /**
   * KycCaseCountOutputType without action
   */
  export type KycCaseCountOutputTypeCountDecisionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseDecisionWhereInput
  }


  /**
   * Models
   */

  /**
   * Model VetxClient
   */

  export type AggregateVetxClient = {
    _count: VetxClientCountAggregateOutputType | null
    _min: VetxClientMinAggregateOutputType | null
    _max: VetxClientMaxAggregateOutputType | null
  }

  export type VetxClientMinAggregateOutputType = {
    id: string | null
    name: string | null
    type: $Enums.VetxClientType | null
    keyHash: string | null
    keyPrefix: string | null
    isActive: boolean | null
    lastUsedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VetxClientMaxAggregateOutputType = {
    id: string | null
    name: string | null
    type: $Enums.VetxClientType | null
    keyHash: string | null
    keyPrefix: string | null
    isActive: boolean | null
    lastUsedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VetxClientCountAggregateOutputType = {
    id: number
    name: number
    type: number
    keyHash: number
    keyPrefix: number
    isActive: number
    lastUsedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type VetxClientMinAggregateInputType = {
    id?: true
    name?: true
    type?: true
    keyHash?: true
    keyPrefix?: true
    isActive?: true
    lastUsedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VetxClientMaxAggregateInputType = {
    id?: true
    name?: true
    type?: true
    keyHash?: true
    keyPrefix?: true
    isActive?: true
    lastUsedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VetxClientCountAggregateInputType = {
    id?: true
    name?: true
    type?: true
    keyHash?: true
    keyPrefix?: true
    isActive?: true
    lastUsedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type VetxClientAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VetxClient to aggregate.
     */
    where?: VetxClientWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxClients to fetch.
     */
    orderBy?: VetxClientOrderByWithRelationInput | VetxClientOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: VetxClientWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxClients from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxClients.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned VetxClients
    **/
    _count?: true | VetxClientCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: VetxClientMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: VetxClientMaxAggregateInputType
  }

  export type GetVetxClientAggregateType<T extends VetxClientAggregateArgs> = {
        [P in keyof T & keyof AggregateVetxClient]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateVetxClient[P]>
      : GetScalarType<T[P], AggregateVetxClient[P]>
  }




  export type VetxClientGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: VetxClientWhereInput
    orderBy?: VetxClientOrderByWithAggregationInput | VetxClientOrderByWithAggregationInput[]
    by: VetxClientScalarFieldEnum[] | VetxClientScalarFieldEnum
    having?: VetxClientScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: VetxClientCountAggregateInputType | true
    _min?: VetxClientMinAggregateInputType
    _max?: VetxClientMaxAggregateInputType
  }

  export type VetxClientGroupByOutputType = {
    id: string
    name: string
    type: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive: boolean
    lastUsedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: VetxClientCountAggregateOutputType | null
    _min: VetxClientMinAggregateOutputType | null
    _max: VetxClientMaxAggregateOutputType | null
  }

  type GetVetxClientGroupByPayload<T extends VetxClientGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<VetxClientGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof VetxClientGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], VetxClientGroupByOutputType[P]>
            : GetScalarType<T[P], VetxClientGroupByOutputType[P]>
        }
      >
    >


  export type VetxClientSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    type?: boolean
    keyHash?: boolean
    keyPrefix?: boolean
    isActive?: boolean
    lastUsedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    kycCases?: boolean | VetxClient$kycCasesArgs<ExtArgs>
    webhookEndpoints?: boolean | VetxClient$webhookEndpointsArgs<ExtArgs>
    documentRequirements?: boolean | VetxClient$documentRequirementsArgs<ExtArgs>
    users?: boolean | VetxClient$usersArgs<ExtArgs>
    verificationTiers?: boolean | VetxClient$verificationTiersArgs<ExtArgs>
    _count?: boolean | VetxClientCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["vetxClient"]>

  export type VetxClientSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    type?: boolean
    keyHash?: boolean
    keyPrefix?: boolean
    isActive?: boolean
    lastUsedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["vetxClient"]>

  export type VetxClientSelectScalar = {
    id?: boolean
    name?: boolean
    type?: boolean
    keyHash?: boolean
    keyPrefix?: boolean
    isActive?: boolean
    lastUsedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type VetxClientInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCases?: boolean | VetxClient$kycCasesArgs<ExtArgs>
    webhookEndpoints?: boolean | VetxClient$webhookEndpointsArgs<ExtArgs>
    documentRequirements?: boolean | VetxClient$documentRequirementsArgs<ExtArgs>
    users?: boolean | VetxClient$usersArgs<ExtArgs>
    verificationTiers?: boolean | VetxClient$verificationTiersArgs<ExtArgs>
    _count?: boolean | VetxClientCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type VetxClientIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $VetxClientPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "VetxClient"
    objects: {
      kycCases: Prisma.$KycCasePayload<ExtArgs>[]
      webhookEndpoints: Prisma.$WebhookEndpointPayload<ExtArgs>[]
      documentRequirements: Prisma.$DocumentRequirementPayload<ExtArgs>[]
      users: Prisma.$VetxUserPayload<ExtArgs>[]
      verificationTiers: Prisma.$VerificationTierPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      type: $Enums.VetxClientType
      keyHash: string
      keyPrefix: string
      isActive: boolean
      lastUsedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["vetxClient"]>
    composites: {}
  }

  type VetxClientGetPayload<S extends boolean | null | undefined | VetxClientDefaultArgs> = $Result.GetResult<Prisma.$VetxClientPayload, S>

  type VetxClientCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<VetxClientFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: VetxClientCountAggregateInputType | true
    }

  export interface VetxClientDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['VetxClient'], meta: { name: 'VetxClient' } }
    /**
     * Find zero or one VetxClient that matches the filter.
     * @param {VetxClientFindUniqueArgs} args - Arguments to find a VetxClient
     * @example
     * // Get one VetxClient
     * const vetxClient = await prisma.vetxClient.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends VetxClientFindUniqueArgs>(args: SelectSubset<T, VetxClientFindUniqueArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one VetxClient that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {VetxClientFindUniqueOrThrowArgs} args - Arguments to find a VetxClient
     * @example
     * // Get one VetxClient
     * const vetxClient = await prisma.vetxClient.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends VetxClientFindUniqueOrThrowArgs>(args: SelectSubset<T, VetxClientFindUniqueOrThrowArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first VetxClient that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientFindFirstArgs} args - Arguments to find a VetxClient
     * @example
     * // Get one VetxClient
     * const vetxClient = await prisma.vetxClient.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends VetxClientFindFirstArgs>(args?: SelectSubset<T, VetxClientFindFirstArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first VetxClient that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientFindFirstOrThrowArgs} args - Arguments to find a VetxClient
     * @example
     * // Get one VetxClient
     * const vetxClient = await prisma.vetxClient.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends VetxClientFindFirstOrThrowArgs>(args?: SelectSubset<T, VetxClientFindFirstOrThrowArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more VetxClients that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all VetxClients
     * const vetxClients = await prisma.vetxClient.findMany()
     * 
     * // Get first 10 VetxClients
     * const vetxClients = await prisma.vetxClient.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const vetxClientWithIdOnly = await prisma.vetxClient.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends VetxClientFindManyArgs>(args?: SelectSubset<T, VetxClientFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a VetxClient.
     * @param {VetxClientCreateArgs} args - Arguments to create a VetxClient.
     * @example
     * // Create one VetxClient
     * const VetxClient = await prisma.vetxClient.create({
     *   data: {
     *     // ... data to create a VetxClient
     *   }
     * })
     * 
     */
    create<T extends VetxClientCreateArgs>(args: SelectSubset<T, VetxClientCreateArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many VetxClients.
     * @param {VetxClientCreateManyArgs} args - Arguments to create many VetxClients.
     * @example
     * // Create many VetxClients
     * const vetxClient = await prisma.vetxClient.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends VetxClientCreateManyArgs>(args?: SelectSubset<T, VetxClientCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many VetxClients and returns the data saved in the database.
     * @param {VetxClientCreateManyAndReturnArgs} args - Arguments to create many VetxClients.
     * @example
     * // Create many VetxClients
     * const vetxClient = await prisma.vetxClient.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many VetxClients and only return the `id`
     * const vetxClientWithIdOnly = await prisma.vetxClient.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends VetxClientCreateManyAndReturnArgs>(args?: SelectSubset<T, VetxClientCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a VetxClient.
     * @param {VetxClientDeleteArgs} args - Arguments to delete one VetxClient.
     * @example
     * // Delete one VetxClient
     * const VetxClient = await prisma.vetxClient.delete({
     *   where: {
     *     // ... filter to delete one VetxClient
     *   }
     * })
     * 
     */
    delete<T extends VetxClientDeleteArgs>(args: SelectSubset<T, VetxClientDeleteArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one VetxClient.
     * @param {VetxClientUpdateArgs} args - Arguments to update one VetxClient.
     * @example
     * // Update one VetxClient
     * const vetxClient = await prisma.vetxClient.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends VetxClientUpdateArgs>(args: SelectSubset<T, VetxClientUpdateArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more VetxClients.
     * @param {VetxClientDeleteManyArgs} args - Arguments to filter VetxClients to delete.
     * @example
     * // Delete a few VetxClients
     * const { count } = await prisma.vetxClient.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends VetxClientDeleteManyArgs>(args?: SelectSubset<T, VetxClientDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more VetxClients.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many VetxClients
     * const vetxClient = await prisma.vetxClient.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends VetxClientUpdateManyArgs>(args: SelectSubset<T, VetxClientUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one VetxClient.
     * @param {VetxClientUpsertArgs} args - Arguments to update or create a VetxClient.
     * @example
     * // Update or create a VetxClient
     * const vetxClient = await prisma.vetxClient.upsert({
     *   create: {
     *     // ... data to create a VetxClient
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the VetxClient we want to update
     *   }
     * })
     */
    upsert<T extends VetxClientUpsertArgs>(args: SelectSubset<T, VetxClientUpsertArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of VetxClients.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientCountArgs} args - Arguments to filter VetxClients to count.
     * @example
     * // Count the number of VetxClients
     * const count = await prisma.vetxClient.count({
     *   where: {
     *     // ... the filter for the VetxClients we want to count
     *   }
     * })
    **/
    count<T extends VetxClientCountArgs>(
      args?: Subset<T, VetxClientCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], VetxClientCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a VetxClient.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends VetxClientAggregateArgs>(args: Subset<T, VetxClientAggregateArgs>): Prisma.PrismaPromise<GetVetxClientAggregateType<T>>

    /**
     * Group by VetxClient.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxClientGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends VetxClientGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: VetxClientGroupByArgs['orderBy'] }
        : { orderBy?: VetxClientGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, VetxClientGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetVetxClientGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the VetxClient model
   */
  readonly fields: VetxClientFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for VetxClient.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__VetxClientClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    kycCases<T extends VetxClient$kycCasesArgs<ExtArgs> = {}>(args?: Subset<T, VetxClient$kycCasesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findMany"> | Null>
    webhookEndpoints<T extends VetxClient$webhookEndpointsArgs<ExtArgs> = {}>(args?: Subset<T, VetxClient$webhookEndpointsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findMany"> | Null>
    documentRequirements<T extends VetxClient$documentRequirementsArgs<ExtArgs> = {}>(args?: Subset<T, VetxClient$documentRequirementsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findMany"> | Null>
    users<T extends VetxClient$usersArgs<ExtArgs> = {}>(args?: Subset<T, VetxClient$usersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "findMany"> | Null>
    verificationTiers<T extends VetxClient$verificationTiersArgs<ExtArgs> = {}>(args?: Subset<T, VetxClient$verificationTiersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the VetxClient model
   */ 
  interface VetxClientFieldRefs {
    readonly id: FieldRef<"VetxClient", 'String'>
    readonly name: FieldRef<"VetxClient", 'String'>
    readonly type: FieldRef<"VetxClient", 'VetxClientType'>
    readonly keyHash: FieldRef<"VetxClient", 'String'>
    readonly keyPrefix: FieldRef<"VetxClient", 'String'>
    readonly isActive: FieldRef<"VetxClient", 'Boolean'>
    readonly lastUsedAt: FieldRef<"VetxClient", 'DateTime'>
    readonly createdAt: FieldRef<"VetxClient", 'DateTime'>
    readonly updatedAt: FieldRef<"VetxClient", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * VetxClient findUnique
   */
  export type VetxClientFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * Filter, which VetxClient to fetch.
     */
    where: VetxClientWhereUniqueInput
  }

  /**
   * VetxClient findUniqueOrThrow
   */
  export type VetxClientFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * Filter, which VetxClient to fetch.
     */
    where: VetxClientWhereUniqueInput
  }

  /**
   * VetxClient findFirst
   */
  export type VetxClientFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * Filter, which VetxClient to fetch.
     */
    where?: VetxClientWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxClients to fetch.
     */
    orderBy?: VetxClientOrderByWithRelationInput | VetxClientOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VetxClients.
     */
    cursor?: VetxClientWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxClients from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxClients.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VetxClients.
     */
    distinct?: VetxClientScalarFieldEnum | VetxClientScalarFieldEnum[]
  }

  /**
   * VetxClient findFirstOrThrow
   */
  export type VetxClientFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * Filter, which VetxClient to fetch.
     */
    where?: VetxClientWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxClients to fetch.
     */
    orderBy?: VetxClientOrderByWithRelationInput | VetxClientOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VetxClients.
     */
    cursor?: VetxClientWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxClients from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxClients.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VetxClients.
     */
    distinct?: VetxClientScalarFieldEnum | VetxClientScalarFieldEnum[]
  }

  /**
   * VetxClient findMany
   */
  export type VetxClientFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * Filter, which VetxClients to fetch.
     */
    where?: VetxClientWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxClients to fetch.
     */
    orderBy?: VetxClientOrderByWithRelationInput | VetxClientOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing VetxClients.
     */
    cursor?: VetxClientWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxClients from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxClients.
     */
    skip?: number
    distinct?: VetxClientScalarFieldEnum | VetxClientScalarFieldEnum[]
  }

  /**
   * VetxClient create
   */
  export type VetxClientCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * The data needed to create a VetxClient.
     */
    data: XOR<VetxClientCreateInput, VetxClientUncheckedCreateInput>
  }

  /**
   * VetxClient createMany
   */
  export type VetxClientCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many VetxClients.
     */
    data: VetxClientCreateManyInput | VetxClientCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * VetxClient createManyAndReturn
   */
  export type VetxClientCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many VetxClients.
     */
    data: VetxClientCreateManyInput | VetxClientCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * VetxClient update
   */
  export type VetxClientUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * The data needed to update a VetxClient.
     */
    data: XOR<VetxClientUpdateInput, VetxClientUncheckedUpdateInput>
    /**
     * Choose, which VetxClient to update.
     */
    where: VetxClientWhereUniqueInput
  }

  /**
   * VetxClient updateMany
   */
  export type VetxClientUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update VetxClients.
     */
    data: XOR<VetxClientUpdateManyMutationInput, VetxClientUncheckedUpdateManyInput>
    /**
     * Filter which VetxClients to update
     */
    where?: VetxClientWhereInput
  }

  /**
   * VetxClient upsert
   */
  export type VetxClientUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * The filter to search for the VetxClient to update in case it exists.
     */
    where: VetxClientWhereUniqueInput
    /**
     * In case the VetxClient found by the `where` argument doesn't exist, create a new VetxClient with this data.
     */
    create: XOR<VetxClientCreateInput, VetxClientUncheckedCreateInput>
    /**
     * In case the VetxClient was found with the provided `where` argument, update it with this data.
     */
    update: XOR<VetxClientUpdateInput, VetxClientUncheckedUpdateInput>
  }

  /**
   * VetxClient delete
   */
  export type VetxClientDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
    /**
     * Filter which VetxClient to delete.
     */
    where: VetxClientWhereUniqueInput
  }

  /**
   * VetxClient deleteMany
   */
  export type VetxClientDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VetxClients to delete
     */
    where?: VetxClientWhereInput
  }

  /**
   * VetxClient.kycCases
   */
  export type VetxClient$kycCasesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    where?: KycCaseWhereInput
    orderBy?: KycCaseOrderByWithRelationInput | KycCaseOrderByWithRelationInput[]
    cursor?: KycCaseWhereUniqueInput
    take?: number
    skip?: number
    distinct?: KycCaseScalarFieldEnum | KycCaseScalarFieldEnum[]
  }

  /**
   * VetxClient.webhookEndpoints
   */
  export type VetxClient$webhookEndpointsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    where?: WebhookEndpointWhereInput
    orderBy?: WebhookEndpointOrderByWithRelationInput | WebhookEndpointOrderByWithRelationInput[]
    cursor?: WebhookEndpointWhereUniqueInput
    take?: number
    skip?: number
    distinct?: WebhookEndpointScalarFieldEnum | WebhookEndpointScalarFieldEnum[]
  }

  /**
   * VetxClient.documentRequirements
   */
  export type VetxClient$documentRequirementsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    where?: DocumentRequirementWhereInput
    orderBy?: DocumentRequirementOrderByWithRelationInput | DocumentRequirementOrderByWithRelationInput[]
    cursor?: DocumentRequirementWhereUniqueInput
    take?: number
    skip?: number
    distinct?: DocumentRequirementScalarFieldEnum | DocumentRequirementScalarFieldEnum[]
  }

  /**
   * VetxClient.users
   */
  export type VetxClient$usersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    where?: VetxUserWhereInput
    orderBy?: VetxUserOrderByWithRelationInput | VetxUserOrderByWithRelationInput[]
    cursor?: VetxUserWhereUniqueInput
    take?: number
    skip?: number
    distinct?: VetxUserScalarFieldEnum | VetxUserScalarFieldEnum[]
  }

  /**
   * VetxClient.verificationTiers
   */
  export type VetxClient$verificationTiersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    where?: VerificationTierWhereInput
    orderBy?: VerificationTierOrderByWithRelationInput | VerificationTierOrderByWithRelationInput[]
    cursor?: VerificationTierWhereUniqueInput
    take?: number
    skip?: number
    distinct?: VerificationTierScalarFieldEnum | VerificationTierScalarFieldEnum[]
  }

  /**
   * VetxClient without action
   */
  export type VetxClientDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxClient
     */
    select?: VetxClientSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxClientInclude<ExtArgs> | null
  }


  /**
   * Model VetxSystemUser
   */

  export type AggregateVetxSystemUser = {
    _count: VetxSystemUserCountAggregateOutputType | null
    _min: VetxSystemUserMinAggregateOutputType | null
    _max: VetxSystemUserMaxAggregateOutputType | null
  }

  export type VetxSystemUserMinAggregateOutputType = {
    id: string | null
    email: string | null
    name: string | null
    passwordHash: string | null
    isActive: boolean | null
    isSuperAdmin: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VetxSystemUserMaxAggregateOutputType = {
    id: string | null
    email: string | null
    name: string | null
    passwordHash: string | null
    isActive: boolean | null
    isSuperAdmin: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VetxSystemUserCountAggregateOutputType = {
    id: number
    email: number
    name: number
    passwordHash: number
    isActive: number
    isSuperAdmin: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type VetxSystemUserMinAggregateInputType = {
    id?: true
    email?: true
    name?: true
    passwordHash?: true
    isActive?: true
    isSuperAdmin?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VetxSystemUserMaxAggregateInputType = {
    id?: true
    email?: true
    name?: true
    passwordHash?: true
    isActive?: true
    isSuperAdmin?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VetxSystemUserCountAggregateInputType = {
    id?: true
    email?: true
    name?: true
    passwordHash?: true
    isActive?: true
    isSuperAdmin?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type VetxSystemUserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VetxSystemUser to aggregate.
     */
    where?: VetxSystemUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxSystemUsers to fetch.
     */
    orderBy?: VetxSystemUserOrderByWithRelationInput | VetxSystemUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: VetxSystemUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxSystemUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxSystemUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned VetxSystemUsers
    **/
    _count?: true | VetxSystemUserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: VetxSystemUserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: VetxSystemUserMaxAggregateInputType
  }

  export type GetVetxSystemUserAggregateType<T extends VetxSystemUserAggregateArgs> = {
        [P in keyof T & keyof AggregateVetxSystemUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateVetxSystemUser[P]>
      : GetScalarType<T[P], AggregateVetxSystemUser[P]>
  }




  export type VetxSystemUserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: VetxSystemUserWhereInput
    orderBy?: VetxSystemUserOrderByWithAggregationInput | VetxSystemUserOrderByWithAggregationInput[]
    by: VetxSystemUserScalarFieldEnum[] | VetxSystemUserScalarFieldEnum
    having?: VetxSystemUserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: VetxSystemUserCountAggregateInputType | true
    _min?: VetxSystemUserMinAggregateInputType
    _max?: VetxSystemUserMaxAggregateInputType
  }

  export type VetxSystemUserGroupByOutputType = {
    id: string
    email: string
    name: string
    passwordHash: string
    isActive: boolean
    isSuperAdmin: boolean
    createdAt: Date
    updatedAt: Date
    _count: VetxSystemUserCountAggregateOutputType | null
    _min: VetxSystemUserMinAggregateOutputType | null
    _max: VetxSystemUserMaxAggregateOutputType | null
  }

  type GetVetxSystemUserGroupByPayload<T extends VetxSystemUserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<VetxSystemUserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof VetxSystemUserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], VetxSystemUserGroupByOutputType[P]>
            : GetScalarType<T[P], VetxSystemUserGroupByOutputType[P]>
        }
      >
    >


  export type VetxSystemUserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    name?: boolean
    passwordHash?: boolean
    isActive?: boolean
    isSuperAdmin?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["vetxSystemUser"]>

  export type VetxSystemUserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    name?: boolean
    passwordHash?: boolean
    isActive?: boolean
    isSuperAdmin?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["vetxSystemUser"]>

  export type VetxSystemUserSelectScalar = {
    id?: boolean
    email?: boolean
    name?: boolean
    passwordHash?: boolean
    isActive?: boolean
    isSuperAdmin?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }


  export type $VetxSystemUserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "VetxSystemUser"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      email: string
      name: string
      passwordHash: string
      isActive: boolean
      isSuperAdmin: boolean
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["vetxSystemUser"]>
    composites: {}
  }

  type VetxSystemUserGetPayload<S extends boolean | null | undefined | VetxSystemUserDefaultArgs> = $Result.GetResult<Prisma.$VetxSystemUserPayload, S>

  type VetxSystemUserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<VetxSystemUserFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: VetxSystemUserCountAggregateInputType | true
    }

  export interface VetxSystemUserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['VetxSystemUser'], meta: { name: 'VetxSystemUser' } }
    /**
     * Find zero or one VetxSystemUser that matches the filter.
     * @param {VetxSystemUserFindUniqueArgs} args - Arguments to find a VetxSystemUser
     * @example
     * // Get one VetxSystemUser
     * const vetxSystemUser = await prisma.vetxSystemUser.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends VetxSystemUserFindUniqueArgs>(args: SelectSubset<T, VetxSystemUserFindUniqueArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one VetxSystemUser that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {VetxSystemUserFindUniqueOrThrowArgs} args - Arguments to find a VetxSystemUser
     * @example
     * // Get one VetxSystemUser
     * const vetxSystemUser = await prisma.vetxSystemUser.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends VetxSystemUserFindUniqueOrThrowArgs>(args: SelectSubset<T, VetxSystemUserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first VetxSystemUser that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserFindFirstArgs} args - Arguments to find a VetxSystemUser
     * @example
     * // Get one VetxSystemUser
     * const vetxSystemUser = await prisma.vetxSystemUser.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends VetxSystemUserFindFirstArgs>(args?: SelectSubset<T, VetxSystemUserFindFirstArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first VetxSystemUser that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserFindFirstOrThrowArgs} args - Arguments to find a VetxSystemUser
     * @example
     * // Get one VetxSystemUser
     * const vetxSystemUser = await prisma.vetxSystemUser.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends VetxSystemUserFindFirstOrThrowArgs>(args?: SelectSubset<T, VetxSystemUserFindFirstOrThrowArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more VetxSystemUsers that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all VetxSystemUsers
     * const vetxSystemUsers = await prisma.vetxSystemUser.findMany()
     * 
     * // Get first 10 VetxSystemUsers
     * const vetxSystemUsers = await prisma.vetxSystemUser.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const vetxSystemUserWithIdOnly = await prisma.vetxSystemUser.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends VetxSystemUserFindManyArgs>(args?: SelectSubset<T, VetxSystemUserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a VetxSystemUser.
     * @param {VetxSystemUserCreateArgs} args - Arguments to create a VetxSystemUser.
     * @example
     * // Create one VetxSystemUser
     * const VetxSystemUser = await prisma.vetxSystemUser.create({
     *   data: {
     *     // ... data to create a VetxSystemUser
     *   }
     * })
     * 
     */
    create<T extends VetxSystemUserCreateArgs>(args: SelectSubset<T, VetxSystemUserCreateArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many VetxSystemUsers.
     * @param {VetxSystemUserCreateManyArgs} args - Arguments to create many VetxSystemUsers.
     * @example
     * // Create many VetxSystemUsers
     * const vetxSystemUser = await prisma.vetxSystemUser.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends VetxSystemUserCreateManyArgs>(args?: SelectSubset<T, VetxSystemUserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many VetxSystemUsers and returns the data saved in the database.
     * @param {VetxSystemUserCreateManyAndReturnArgs} args - Arguments to create many VetxSystemUsers.
     * @example
     * // Create many VetxSystemUsers
     * const vetxSystemUser = await prisma.vetxSystemUser.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many VetxSystemUsers and only return the `id`
     * const vetxSystemUserWithIdOnly = await prisma.vetxSystemUser.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends VetxSystemUserCreateManyAndReturnArgs>(args?: SelectSubset<T, VetxSystemUserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a VetxSystemUser.
     * @param {VetxSystemUserDeleteArgs} args - Arguments to delete one VetxSystemUser.
     * @example
     * // Delete one VetxSystemUser
     * const VetxSystemUser = await prisma.vetxSystemUser.delete({
     *   where: {
     *     // ... filter to delete one VetxSystemUser
     *   }
     * })
     * 
     */
    delete<T extends VetxSystemUserDeleteArgs>(args: SelectSubset<T, VetxSystemUserDeleteArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one VetxSystemUser.
     * @param {VetxSystemUserUpdateArgs} args - Arguments to update one VetxSystemUser.
     * @example
     * // Update one VetxSystemUser
     * const vetxSystemUser = await prisma.vetxSystemUser.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends VetxSystemUserUpdateArgs>(args: SelectSubset<T, VetxSystemUserUpdateArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more VetxSystemUsers.
     * @param {VetxSystemUserDeleteManyArgs} args - Arguments to filter VetxSystemUsers to delete.
     * @example
     * // Delete a few VetxSystemUsers
     * const { count } = await prisma.vetxSystemUser.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends VetxSystemUserDeleteManyArgs>(args?: SelectSubset<T, VetxSystemUserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more VetxSystemUsers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many VetxSystemUsers
     * const vetxSystemUser = await prisma.vetxSystemUser.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends VetxSystemUserUpdateManyArgs>(args: SelectSubset<T, VetxSystemUserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one VetxSystemUser.
     * @param {VetxSystemUserUpsertArgs} args - Arguments to update or create a VetxSystemUser.
     * @example
     * // Update or create a VetxSystemUser
     * const vetxSystemUser = await prisma.vetxSystemUser.upsert({
     *   create: {
     *     // ... data to create a VetxSystemUser
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the VetxSystemUser we want to update
     *   }
     * })
     */
    upsert<T extends VetxSystemUserUpsertArgs>(args: SelectSubset<T, VetxSystemUserUpsertArgs<ExtArgs>>): Prisma__VetxSystemUserClient<$Result.GetResult<Prisma.$VetxSystemUserPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of VetxSystemUsers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserCountArgs} args - Arguments to filter VetxSystemUsers to count.
     * @example
     * // Count the number of VetxSystemUsers
     * const count = await prisma.vetxSystemUser.count({
     *   where: {
     *     // ... the filter for the VetxSystemUsers we want to count
     *   }
     * })
    **/
    count<T extends VetxSystemUserCountArgs>(
      args?: Subset<T, VetxSystemUserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], VetxSystemUserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a VetxSystemUser.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends VetxSystemUserAggregateArgs>(args: Subset<T, VetxSystemUserAggregateArgs>): Prisma.PrismaPromise<GetVetxSystemUserAggregateType<T>>

    /**
     * Group by VetxSystemUser.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxSystemUserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends VetxSystemUserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: VetxSystemUserGroupByArgs['orderBy'] }
        : { orderBy?: VetxSystemUserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, VetxSystemUserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetVetxSystemUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the VetxSystemUser model
   */
  readonly fields: VetxSystemUserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for VetxSystemUser.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__VetxSystemUserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the VetxSystemUser model
   */ 
  interface VetxSystemUserFieldRefs {
    readonly id: FieldRef<"VetxSystemUser", 'String'>
    readonly email: FieldRef<"VetxSystemUser", 'String'>
    readonly name: FieldRef<"VetxSystemUser", 'String'>
    readonly passwordHash: FieldRef<"VetxSystemUser", 'String'>
    readonly isActive: FieldRef<"VetxSystemUser", 'Boolean'>
    readonly isSuperAdmin: FieldRef<"VetxSystemUser", 'Boolean'>
    readonly createdAt: FieldRef<"VetxSystemUser", 'DateTime'>
    readonly updatedAt: FieldRef<"VetxSystemUser", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * VetxSystemUser findUnique
   */
  export type VetxSystemUserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * Filter, which VetxSystemUser to fetch.
     */
    where: VetxSystemUserWhereUniqueInput
  }

  /**
   * VetxSystemUser findUniqueOrThrow
   */
  export type VetxSystemUserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * Filter, which VetxSystemUser to fetch.
     */
    where: VetxSystemUserWhereUniqueInput
  }

  /**
   * VetxSystemUser findFirst
   */
  export type VetxSystemUserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * Filter, which VetxSystemUser to fetch.
     */
    where?: VetxSystemUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxSystemUsers to fetch.
     */
    orderBy?: VetxSystemUserOrderByWithRelationInput | VetxSystemUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VetxSystemUsers.
     */
    cursor?: VetxSystemUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxSystemUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxSystemUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VetxSystemUsers.
     */
    distinct?: VetxSystemUserScalarFieldEnum | VetxSystemUserScalarFieldEnum[]
  }

  /**
   * VetxSystemUser findFirstOrThrow
   */
  export type VetxSystemUserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * Filter, which VetxSystemUser to fetch.
     */
    where?: VetxSystemUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxSystemUsers to fetch.
     */
    orderBy?: VetxSystemUserOrderByWithRelationInput | VetxSystemUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VetxSystemUsers.
     */
    cursor?: VetxSystemUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxSystemUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxSystemUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VetxSystemUsers.
     */
    distinct?: VetxSystemUserScalarFieldEnum | VetxSystemUserScalarFieldEnum[]
  }

  /**
   * VetxSystemUser findMany
   */
  export type VetxSystemUserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * Filter, which VetxSystemUsers to fetch.
     */
    where?: VetxSystemUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxSystemUsers to fetch.
     */
    orderBy?: VetxSystemUserOrderByWithRelationInput | VetxSystemUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing VetxSystemUsers.
     */
    cursor?: VetxSystemUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxSystemUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxSystemUsers.
     */
    skip?: number
    distinct?: VetxSystemUserScalarFieldEnum | VetxSystemUserScalarFieldEnum[]
  }

  /**
   * VetxSystemUser create
   */
  export type VetxSystemUserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * The data needed to create a VetxSystemUser.
     */
    data: XOR<VetxSystemUserCreateInput, VetxSystemUserUncheckedCreateInput>
  }

  /**
   * VetxSystemUser createMany
   */
  export type VetxSystemUserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many VetxSystemUsers.
     */
    data: VetxSystemUserCreateManyInput | VetxSystemUserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * VetxSystemUser createManyAndReturn
   */
  export type VetxSystemUserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many VetxSystemUsers.
     */
    data: VetxSystemUserCreateManyInput | VetxSystemUserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * VetxSystemUser update
   */
  export type VetxSystemUserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * The data needed to update a VetxSystemUser.
     */
    data: XOR<VetxSystemUserUpdateInput, VetxSystemUserUncheckedUpdateInput>
    /**
     * Choose, which VetxSystemUser to update.
     */
    where: VetxSystemUserWhereUniqueInput
  }

  /**
   * VetxSystemUser updateMany
   */
  export type VetxSystemUserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update VetxSystemUsers.
     */
    data: XOR<VetxSystemUserUpdateManyMutationInput, VetxSystemUserUncheckedUpdateManyInput>
    /**
     * Filter which VetxSystemUsers to update
     */
    where?: VetxSystemUserWhereInput
  }

  /**
   * VetxSystemUser upsert
   */
  export type VetxSystemUserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * The filter to search for the VetxSystemUser to update in case it exists.
     */
    where: VetxSystemUserWhereUniqueInput
    /**
     * In case the VetxSystemUser found by the `where` argument doesn't exist, create a new VetxSystemUser with this data.
     */
    create: XOR<VetxSystemUserCreateInput, VetxSystemUserUncheckedCreateInput>
    /**
     * In case the VetxSystemUser was found with the provided `where` argument, update it with this data.
     */
    update: XOR<VetxSystemUserUpdateInput, VetxSystemUserUncheckedUpdateInput>
  }

  /**
   * VetxSystemUser delete
   */
  export type VetxSystemUserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
    /**
     * Filter which VetxSystemUser to delete.
     */
    where: VetxSystemUserWhereUniqueInput
  }

  /**
   * VetxSystemUser deleteMany
   */
  export type VetxSystemUserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VetxSystemUsers to delete
     */
    where?: VetxSystemUserWhereInput
  }

  /**
   * VetxSystemUser without action
   */
  export type VetxSystemUserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxSystemUser
     */
    select?: VetxSystemUserSelect<ExtArgs> | null
  }


  /**
   * Model VetxUser
   */

  export type AggregateVetxUser = {
    _count: VetxUserCountAggregateOutputType | null
    _min: VetxUserMinAggregateOutputType | null
    _max: VetxUserMaxAggregateOutputType | null
  }

  export type VetxUserMinAggregateOutputType = {
    id: string | null
    clientId: string | null
    email: string | null
    name: string | null
    role: $Enums.VetxUserRole | null
    status: $Enums.VetxUserStatus | null
    inviteTokenHash: string | null
    inviteExpiresAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VetxUserMaxAggregateOutputType = {
    id: string | null
    clientId: string | null
    email: string | null
    name: string | null
    role: $Enums.VetxUserRole | null
    status: $Enums.VetxUserStatus | null
    inviteTokenHash: string | null
    inviteExpiresAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VetxUserCountAggregateOutputType = {
    id: number
    clientId: number
    email: number
    name: number
    role: number
    status: number
    inviteTokenHash: number
    inviteExpiresAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type VetxUserMinAggregateInputType = {
    id?: true
    clientId?: true
    email?: true
    name?: true
    role?: true
    status?: true
    inviteTokenHash?: true
    inviteExpiresAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VetxUserMaxAggregateInputType = {
    id?: true
    clientId?: true
    email?: true
    name?: true
    role?: true
    status?: true
    inviteTokenHash?: true
    inviteExpiresAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VetxUserCountAggregateInputType = {
    id?: true
    clientId?: true
    email?: true
    name?: true
    role?: true
    status?: true
    inviteTokenHash?: true
    inviteExpiresAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type VetxUserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VetxUser to aggregate.
     */
    where?: VetxUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxUsers to fetch.
     */
    orderBy?: VetxUserOrderByWithRelationInput | VetxUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: VetxUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned VetxUsers
    **/
    _count?: true | VetxUserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: VetxUserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: VetxUserMaxAggregateInputType
  }

  export type GetVetxUserAggregateType<T extends VetxUserAggregateArgs> = {
        [P in keyof T & keyof AggregateVetxUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateVetxUser[P]>
      : GetScalarType<T[P], AggregateVetxUser[P]>
  }




  export type VetxUserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: VetxUserWhereInput
    orderBy?: VetxUserOrderByWithAggregationInput | VetxUserOrderByWithAggregationInput[]
    by: VetxUserScalarFieldEnum[] | VetxUserScalarFieldEnum
    having?: VetxUserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: VetxUserCountAggregateInputType | true
    _min?: VetxUserMinAggregateInputType
    _max?: VetxUserMaxAggregateInputType
  }

  export type VetxUserGroupByOutputType = {
    id: string
    clientId: string
    email: string
    name: string
    role: $Enums.VetxUserRole
    status: $Enums.VetxUserStatus
    inviteTokenHash: string | null
    inviteExpiresAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: VetxUserCountAggregateOutputType | null
    _min: VetxUserMinAggregateOutputType | null
    _max: VetxUserMaxAggregateOutputType | null
  }

  type GetVetxUserGroupByPayload<T extends VetxUserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<VetxUserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof VetxUserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], VetxUserGroupByOutputType[P]>
            : GetScalarType<T[P], VetxUserGroupByOutputType[P]>
        }
      >
    >


  export type VetxUserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    inviteTokenHash?: boolean
    inviteExpiresAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["vetxUser"]>

  export type VetxUserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    inviteTokenHash?: boolean
    inviteExpiresAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["vetxUser"]>

  export type VetxUserSelectScalar = {
    id?: boolean
    clientId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    inviteTokenHash?: boolean
    inviteExpiresAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type VetxUserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }
  export type VetxUserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }

  export type $VetxUserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "VetxUser"
    objects: {
      client: Prisma.$VetxClientPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      clientId: string
      email: string
      name: string
      role: $Enums.VetxUserRole
      status: $Enums.VetxUserStatus
      inviteTokenHash: string | null
      inviteExpiresAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["vetxUser"]>
    composites: {}
  }

  type VetxUserGetPayload<S extends boolean | null | undefined | VetxUserDefaultArgs> = $Result.GetResult<Prisma.$VetxUserPayload, S>

  type VetxUserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<VetxUserFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: VetxUserCountAggregateInputType | true
    }

  export interface VetxUserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['VetxUser'], meta: { name: 'VetxUser' } }
    /**
     * Find zero or one VetxUser that matches the filter.
     * @param {VetxUserFindUniqueArgs} args - Arguments to find a VetxUser
     * @example
     * // Get one VetxUser
     * const vetxUser = await prisma.vetxUser.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends VetxUserFindUniqueArgs>(args: SelectSubset<T, VetxUserFindUniqueArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one VetxUser that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {VetxUserFindUniqueOrThrowArgs} args - Arguments to find a VetxUser
     * @example
     * // Get one VetxUser
     * const vetxUser = await prisma.vetxUser.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends VetxUserFindUniqueOrThrowArgs>(args: SelectSubset<T, VetxUserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first VetxUser that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserFindFirstArgs} args - Arguments to find a VetxUser
     * @example
     * // Get one VetxUser
     * const vetxUser = await prisma.vetxUser.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends VetxUserFindFirstArgs>(args?: SelectSubset<T, VetxUserFindFirstArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first VetxUser that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserFindFirstOrThrowArgs} args - Arguments to find a VetxUser
     * @example
     * // Get one VetxUser
     * const vetxUser = await prisma.vetxUser.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends VetxUserFindFirstOrThrowArgs>(args?: SelectSubset<T, VetxUserFindFirstOrThrowArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more VetxUsers that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all VetxUsers
     * const vetxUsers = await prisma.vetxUser.findMany()
     * 
     * // Get first 10 VetxUsers
     * const vetxUsers = await prisma.vetxUser.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const vetxUserWithIdOnly = await prisma.vetxUser.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends VetxUserFindManyArgs>(args?: SelectSubset<T, VetxUserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a VetxUser.
     * @param {VetxUserCreateArgs} args - Arguments to create a VetxUser.
     * @example
     * // Create one VetxUser
     * const VetxUser = await prisma.vetxUser.create({
     *   data: {
     *     // ... data to create a VetxUser
     *   }
     * })
     * 
     */
    create<T extends VetxUserCreateArgs>(args: SelectSubset<T, VetxUserCreateArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many VetxUsers.
     * @param {VetxUserCreateManyArgs} args - Arguments to create many VetxUsers.
     * @example
     * // Create many VetxUsers
     * const vetxUser = await prisma.vetxUser.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends VetxUserCreateManyArgs>(args?: SelectSubset<T, VetxUserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many VetxUsers and returns the data saved in the database.
     * @param {VetxUserCreateManyAndReturnArgs} args - Arguments to create many VetxUsers.
     * @example
     * // Create many VetxUsers
     * const vetxUser = await prisma.vetxUser.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many VetxUsers and only return the `id`
     * const vetxUserWithIdOnly = await prisma.vetxUser.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends VetxUserCreateManyAndReturnArgs>(args?: SelectSubset<T, VetxUserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a VetxUser.
     * @param {VetxUserDeleteArgs} args - Arguments to delete one VetxUser.
     * @example
     * // Delete one VetxUser
     * const VetxUser = await prisma.vetxUser.delete({
     *   where: {
     *     // ... filter to delete one VetxUser
     *   }
     * })
     * 
     */
    delete<T extends VetxUserDeleteArgs>(args: SelectSubset<T, VetxUserDeleteArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one VetxUser.
     * @param {VetxUserUpdateArgs} args - Arguments to update one VetxUser.
     * @example
     * // Update one VetxUser
     * const vetxUser = await prisma.vetxUser.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends VetxUserUpdateArgs>(args: SelectSubset<T, VetxUserUpdateArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more VetxUsers.
     * @param {VetxUserDeleteManyArgs} args - Arguments to filter VetxUsers to delete.
     * @example
     * // Delete a few VetxUsers
     * const { count } = await prisma.vetxUser.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends VetxUserDeleteManyArgs>(args?: SelectSubset<T, VetxUserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more VetxUsers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many VetxUsers
     * const vetxUser = await prisma.vetxUser.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends VetxUserUpdateManyArgs>(args: SelectSubset<T, VetxUserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one VetxUser.
     * @param {VetxUserUpsertArgs} args - Arguments to update or create a VetxUser.
     * @example
     * // Update or create a VetxUser
     * const vetxUser = await prisma.vetxUser.upsert({
     *   create: {
     *     // ... data to create a VetxUser
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the VetxUser we want to update
     *   }
     * })
     */
    upsert<T extends VetxUserUpsertArgs>(args: SelectSubset<T, VetxUserUpsertArgs<ExtArgs>>): Prisma__VetxUserClient<$Result.GetResult<Prisma.$VetxUserPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of VetxUsers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserCountArgs} args - Arguments to filter VetxUsers to count.
     * @example
     * // Count the number of VetxUsers
     * const count = await prisma.vetxUser.count({
     *   where: {
     *     // ... the filter for the VetxUsers we want to count
     *   }
     * })
    **/
    count<T extends VetxUserCountArgs>(
      args?: Subset<T, VetxUserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], VetxUserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a VetxUser.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends VetxUserAggregateArgs>(args: Subset<T, VetxUserAggregateArgs>): Prisma.PrismaPromise<GetVetxUserAggregateType<T>>

    /**
     * Group by VetxUser.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VetxUserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends VetxUserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: VetxUserGroupByArgs['orderBy'] }
        : { orderBy?: VetxUserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, VetxUserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetVetxUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the VetxUser model
   */
  readonly fields: VetxUserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for VetxUser.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__VetxUserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    client<T extends VetxClientDefaultArgs<ExtArgs> = {}>(args?: Subset<T, VetxClientDefaultArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the VetxUser model
   */ 
  interface VetxUserFieldRefs {
    readonly id: FieldRef<"VetxUser", 'String'>
    readonly clientId: FieldRef<"VetxUser", 'String'>
    readonly email: FieldRef<"VetxUser", 'String'>
    readonly name: FieldRef<"VetxUser", 'String'>
    readonly role: FieldRef<"VetxUser", 'VetxUserRole'>
    readonly status: FieldRef<"VetxUser", 'VetxUserStatus'>
    readonly inviteTokenHash: FieldRef<"VetxUser", 'String'>
    readonly inviteExpiresAt: FieldRef<"VetxUser", 'DateTime'>
    readonly createdAt: FieldRef<"VetxUser", 'DateTime'>
    readonly updatedAt: FieldRef<"VetxUser", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * VetxUser findUnique
   */
  export type VetxUserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * Filter, which VetxUser to fetch.
     */
    where: VetxUserWhereUniqueInput
  }

  /**
   * VetxUser findUniqueOrThrow
   */
  export type VetxUserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * Filter, which VetxUser to fetch.
     */
    where: VetxUserWhereUniqueInput
  }

  /**
   * VetxUser findFirst
   */
  export type VetxUserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * Filter, which VetxUser to fetch.
     */
    where?: VetxUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxUsers to fetch.
     */
    orderBy?: VetxUserOrderByWithRelationInput | VetxUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VetxUsers.
     */
    cursor?: VetxUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VetxUsers.
     */
    distinct?: VetxUserScalarFieldEnum | VetxUserScalarFieldEnum[]
  }

  /**
   * VetxUser findFirstOrThrow
   */
  export type VetxUserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * Filter, which VetxUser to fetch.
     */
    where?: VetxUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxUsers to fetch.
     */
    orderBy?: VetxUserOrderByWithRelationInput | VetxUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VetxUsers.
     */
    cursor?: VetxUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VetxUsers.
     */
    distinct?: VetxUserScalarFieldEnum | VetxUserScalarFieldEnum[]
  }

  /**
   * VetxUser findMany
   */
  export type VetxUserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * Filter, which VetxUsers to fetch.
     */
    where?: VetxUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VetxUsers to fetch.
     */
    orderBy?: VetxUserOrderByWithRelationInput | VetxUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing VetxUsers.
     */
    cursor?: VetxUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VetxUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VetxUsers.
     */
    skip?: number
    distinct?: VetxUserScalarFieldEnum | VetxUserScalarFieldEnum[]
  }

  /**
   * VetxUser create
   */
  export type VetxUserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * The data needed to create a VetxUser.
     */
    data: XOR<VetxUserCreateInput, VetxUserUncheckedCreateInput>
  }

  /**
   * VetxUser createMany
   */
  export type VetxUserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many VetxUsers.
     */
    data: VetxUserCreateManyInput | VetxUserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * VetxUser createManyAndReturn
   */
  export type VetxUserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many VetxUsers.
     */
    data: VetxUserCreateManyInput | VetxUserCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * VetxUser update
   */
  export type VetxUserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * The data needed to update a VetxUser.
     */
    data: XOR<VetxUserUpdateInput, VetxUserUncheckedUpdateInput>
    /**
     * Choose, which VetxUser to update.
     */
    where: VetxUserWhereUniqueInput
  }

  /**
   * VetxUser updateMany
   */
  export type VetxUserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update VetxUsers.
     */
    data: XOR<VetxUserUpdateManyMutationInput, VetxUserUncheckedUpdateManyInput>
    /**
     * Filter which VetxUsers to update
     */
    where?: VetxUserWhereInput
  }

  /**
   * VetxUser upsert
   */
  export type VetxUserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * The filter to search for the VetxUser to update in case it exists.
     */
    where: VetxUserWhereUniqueInput
    /**
     * In case the VetxUser found by the `where` argument doesn't exist, create a new VetxUser with this data.
     */
    create: XOR<VetxUserCreateInput, VetxUserUncheckedCreateInput>
    /**
     * In case the VetxUser was found with the provided `where` argument, update it with this data.
     */
    update: XOR<VetxUserUpdateInput, VetxUserUncheckedUpdateInput>
  }

  /**
   * VetxUser delete
   */
  export type VetxUserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
    /**
     * Filter which VetxUser to delete.
     */
    where: VetxUserWhereUniqueInput
  }

  /**
   * VetxUser deleteMany
   */
  export type VetxUserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VetxUsers to delete
     */
    where?: VetxUserWhereInput
  }

  /**
   * VetxUser without action
   */
  export type VetxUserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VetxUser
     */
    select?: VetxUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VetxUserInclude<ExtArgs> | null
  }


  /**
   * Model DocumentRequirement
   */

  export type AggregateDocumentRequirement = {
    _count: DocumentRequirementCountAggregateOutputType | null
    _min: DocumentRequirementMinAggregateOutputType | null
    _max: DocumentRequirementMaxAggregateOutputType | null
  }

  export type DocumentRequirementMinAggregateOutputType = {
    id: string | null
    clientId: string | null
    entityType: $Enums.KybEntityType | null
    documentType: $Enums.KycDocumentType | null
    label: string | null
    description: string | null
    level: $Enums.RequirementLevel | null
    createdAt: Date | null
  }

  export type DocumentRequirementMaxAggregateOutputType = {
    id: string | null
    clientId: string | null
    entityType: $Enums.KybEntityType | null
    documentType: $Enums.KycDocumentType | null
    label: string | null
    description: string | null
    level: $Enums.RequirementLevel | null
    createdAt: Date | null
  }

  export type DocumentRequirementCountAggregateOutputType = {
    id: number
    clientId: number
    entityType: number
    documentType: number
    label: number
    description: number
    level: number
    createdAt: number
    _all: number
  }


  export type DocumentRequirementMinAggregateInputType = {
    id?: true
    clientId?: true
    entityType?: true
    documentType?: true
    label?: true
    description?: true
    level?: true
    createdAt?: true
  }

  export type DocumentRequirementMaxAggregateInputType = {
    id?: true
    clientId?: true
    entityType?: true
    documentType?: true
    label?: true
    description?: true
    level?: true
    createdAt?: true
  }

  export type DocumentRequirementCountAggregateInputType = {
    id?: true
    clientId?: true
    entityType?: true
    documentType?: true
    label?: true
    description?: true
    level?: true
    createdAt?: true
    _all?: true
  }

  export type DocumentRequirementAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which DocumentRequirement to aggregate.
     */
    where?: DocumentRequirementWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirements to fetch.
     */
    orderBy?: DocumentRequirementOrderByWithRelationInput | DocumentRequirementOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: DocumentRequirementWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirements from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirements.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned DocumentRequirements
    **/
    _count?: true | DocumentRequirementCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: DocumentRequirementMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: DocumentRequirementMaxAggregateInputType
  }

  export type GetDocumentRequirementAggregateType<T extends DocumentRequirementAggregateArgs> = {
        [P in keyof T & keyof AggregateDocumentRequirement]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateDocumentRequirement[P]>
      : GetScalarType<T[P], AggregateDocumentRequirement[P]>
  }




  export type DocumentRequirementGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: DocumentRequirementWhereInput
    orderBy?: DocumentRequirementOrderByWithAggregationInput | DocumentRequirementOrderByWithAggregationInput[]
    by: DocumentRequirementScalarFieldEnum[] | DocumentRequirementScalarFieldEnum
    having?: DocumentRequirementScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: DocumentRequirementCountAggregateInputType | true
    _min?: DocumentRequirementMinAggregateInputType
    _max?: DocumentRequirementMaxAggregateInputType
  }

  export type DocumentRequirementGroupByOutputType = {
    id: string
    clientId: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description: string | null
    level: $Enums.RequirementLevel
    createdAt: Date
    _count: DocumentRequirementCountAggregateOutputType | null
    _min: DocumentRequirementMinAggregateOutputType | null
    _max: DocumentRequirementMaxAggregateOutputType | null
  }

  type GetDocumentRequirementGroupByPayload<T extends DocumentRequirementGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<DocumentRequirementGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof DocumentRequirementGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], DocumentRequirementGroupByOutputType[P]>
            : GetScalarType<T[P], DocumentRequirementGroupByOutputType[P]>
        }
      >
    >


  export type DocumentRequirementSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    entityType?: boolean
    documentType?: boolean
    label?: boolean
    description?: boolean
    level?: boolean
    createdAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    tierLevels?: boolean | DocumentRequirement$tierLevelsArgs<ExtArgs>
    _count?: boolean | DocumentRequirementCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["documentRequirement"]>

  export type DocumentRequirementSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    entityType?: boolean
    documentType?: boolean
    label?: boolean
    description?: boolean
    level?: boolean
    createdAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["documentRequirement"]>

  export type DocumentRequirementSelectScalar = {
    id?: boolean
    clientId?: boolean
    entityType?: boolean
    documentType?: boolean
    label?: boolean
    description?: boolean
    level?: boolean
    createdAt?: boolean
  }

  export type DocumentRequirementInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    tierLevels?: boolean | DocumentRequirement$tierLevelsArgs<ExtArgs>
    _count?: boolean | DocumentRequirementCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type DocumentRequirementIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }

  export type $DocumentRequirementPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "DocumentRequirement"
    objects: {
      client: Prisma.$VetxClientPayload<ExtArgs>
      tierLevels: Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      clientId: string
      entityType: $Enums.KybEntityType
      documentType: $Enums.KycDocumentType
      label: string
      description: string | null
      level: $Enums.RequirementLevel
      createdAt: Date
    }, ExtArgs["result"]["documentRequirement"]>
    composites: {}
  }

  type DocumentRequirementGetPayload<S extends boolean | null | undefined | DocumentRequirementDefaultArgs> = $Result.GetResult<Prisma.$DocumentRequirementPayload, S>

  type DocumentRequirementCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<DocumentRequirementFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: DocumentRequirementCountAggregateInputType | true
    }

  export interface DocumentRequirementDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['DocumentRequirement'], meta: { name: 'DocumentRequirement' } }
    /**
     * Find zero or one DocumentRequirement that matches the filter.
     * @param {DocumentRequirementFindUniqueArgs} args - Arguments to find a DocumentRequirement
     * @example
     * // Get one DocumentRequirement
     * const documentRequirement = await prisma.documentRequirement.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends DocumentRequirementFindUniqueArgs>(args: SelectSubset<T, DocumentRequirementFindUniqueArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one DocumentRequirement that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {DocumentRequirementFindUniqueOrThrowArgs} args - Arguments to find a DocumentRequirement
     * @example
     * // Get one DocumentRequirement
     * const documentRequirement = await prisma.documentRequirement.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends DocumentRequirementFindUniqueOrThrowArgs>(args: SelectSubset<T, DocumentRequirementFindUniqueOrThrowArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first DocumentRequirement that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementFindFirstArgs} args - Arguments to find a DocumentRequirement
     * @example
     * // Get one DocumentRequirement
     * const documentRequirement = await prisma.documentRequirement.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends DocumentRequirementFindFirstArgs>(args?: SelectSubset<T, DocumentRequirementFindFirstArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first DocumentRequirement that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementFindFirstOrThrowArgs} args - Arguments to find a DocumentRequirement
     * @example
     * // Get one DocumentRequirement
     * const documentRequirement = await prisma.documentRequirement.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends DocumentRequirementFindFirstOrThrowArgs>(args?: SelectSubset<T, DocumentRequirementFindFirstOrThrowArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more DocumentRequirements that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all DocumentRequirements
     * const documentRequirements = await prisma.documentRequirement.findMany()
     * 
     * // Get first 10 DocumentRequirements
     * const documentRequirements = await prisma.documentRequirement.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const documentRequirementWithIdOnly = await prisma.documentRequirement.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends DocumentRequirementFindManyArgs>(args?: SelectSubset<T, DocumentRequirementFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a DocumentRequirement.
     * @param {DocumentRequirementCreateArgs} args - Arguments to create a DocumentRequirement.
     * @example
     * // Create one DocumentRequirement
     * const DocumentRequirement = await prisma.documentRequirement.create({
     *   data: {
     *     // ... data to create a DocumentRequirement
     *   }
     * })
     * 
     */
    create<T extends DocumentRequirementCreateArgs>(args: SelectSubset<T, DocumentRequirementCreateArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many DocumentRequirements.
     * @param {DocumentRequirementCreateManyArgs} args - Arguments to create many DocumentRequirements.
     * @example
     * // Create many DocumentRequirements
     * const documentRequirement = await prisma.documentRequirement.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends DocumentRequirementCreateManyArgs>(args?: SelectSubset<T, DocumentRequirementCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many DocumentRequirements and returns the data saved in the database.
     * @param {DocumentRequirementCreateManyAndReturnArgs} args - Arguments to create many DocumentRequirements.
     * @example
     * // Create many DocumentRequirements
     * const documentRequirement = await prisma.documentRequirement.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many DocumentRequirements and only return the `id`
     * const documentRequirementWithIdOnly = await prisma.documentRequirement.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends DocumentRequirementCreateManyAndReturnArgs>(args?: SelectSubset<T, DocumentRequirementCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a DocumentRequirement.
     * @param {DocumentRequirementDeleteArgs} args - Arguments to delete one DocumentRequirement.
     * @example
     * // Delete one DocumentRequirement
     * const DocumentRequirement = await prisma.documentRequirement.delete({
     *   where: {
     *     // ... filter to delete one DocumentRequirement
     *   }
     * })
     * 
     */
    delete<T extends DocumentRequirementDeleteArgs>(args: SelectSubset<T, DocumentRequirementDeleteArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one DocumentRequirement.
     * @param {DocumentRequirementUpdateArgs} args - Arguments to update one DocumentRequirement.
     * @example
     * // Update one DocumentRequirement
     * const documentRequirement = await prisma.documentRequirement.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends DocumentRequirementUpdateArgs>(args: SelectSubset<T, DocumentRequirementUpdateArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more DocumentRequirements.
     * @param {DocumentRequirementDeleteManyArgs} args - Arguments to filter DocumentRequirements to delete.
     * @example
     * // Delete a few DocumentRequirements
     * const { count } = await prisma.documentRequirement.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends DocumentRequirementDeleteManyArgs>(args?: SelectSubset<T, DocumentRequirementDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more DocumentRequirements.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many DocumentRequirements
     * const documentRequirement = await prisma.documentRequirement.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends DocumentRequirementUpdateManyArgs>(args: SelectSubset<T, DocumentRequirementUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one DocumentRequirement.
     * @param {DocumentRequirementUpsertArgs} args - Arguments to update or create a DocumentRequirement.
     * @example
     * // Update or create a DocumentRequirement
     * const documentRequirement = await prisma.documentRequirement.upsert({
     *   create: {
     *     // ... data to create a DocumentRequirement
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the DocumentRequirement we want to update
     *   }
     * })
     */
    upsert<T extends DocumentRequirementUpsertArgs>(args: SelectSubset<T, DocumentRequirementUpsertArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of DocumentRequirements.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementCountArgs} args - Arguments to filter DocumentRequirements to count.
     * @example
     * // Count the number of DocumentRequirements
     * const count = await prisma.documentRequirement.count({
     *   where: {
     *     // ... the filter for the DocumentRequirements we want to count
     *   }
     * })
    **/
    count<T extends DocumentRequirementCountArgs>(
      args?: Subset<T, DocumentRequirementCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], DocumentRequirementCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a DocumentRequirement.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends DocumentRequirementAggregateArgs>(args: Subset<T, DocumentRequirementAggregateArgs>): Prisma.PrismaPromise<GetDocumentRequirementAggregateType<T>>

    /**
     * Group by DocumentRequirement.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends DocumentRequirementGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: DocumentRequirementGroupByArgs['orderBy'] }
        : { orderBy?: DocumentRequirementGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, DocumentRequirementGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDocumentRequirementGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the DocumentRequirement model
   */
  readonly fields: DocumentRequirementFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for DocumentRequirement.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__DocumentRequirementClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    client<T extends VetxClientDefaultArgs<ExtArgs> = {}>(args?: Subset<T, VetxClientDefaultArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    tierLevels<T extends DocumentRequirement$tierLevelsArgs<ExtArgs> = {}>(args?: Subset<T, DocumentRequirement$tierLevelsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the DocumentRequirement model
   */ 
  interface DocumentRequirementFieldRefs {
    readonly id: FieldRef<"DocumentRequirement", 'String'>
    readonly clientId: FieldRef<"DocumentRequirement", 'String'>
    readonly entityType: FieldRef<"DocumentRequirement", 'KybEntityType'>
    readonly documentType: FieldRef<"DocumentRequirement", 'KycDocumentType'>
    readonly label: FieldRef<"DocumentRequirement", 'String'>
    readonly description: FieldRef<"DocumentRequirement", 'String'>
    readonly level: FieldRef<"DocumentRequirement", 'RequirementLevel'>
    readonly createdAt: FieldRef<"DocumentRequirement", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * DocumentRequirement findUnique
   */
  export type DocumentRequirementFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirement to fetch.
     */
    where: DocumentRequirementWhereUniqueInput
  }

  /**
   * DocumentRequirement findUniqueOrThrow
   */
  export type DocumentRequirementFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirement to fetch.
     */
    where: DocumentRequirementWhereUniqueInput
  }

  /**
   * DocumentRequirement findFirst
   */
  export type DocumentRequirementFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirement to fetch.
     */
    where?: DocumentRequirementWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirements to fetch.
     */
    orderBy?: DocumentRequirementOrderByWithRelationInput | DocumentRequirementOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for DocumentRequirements.
     */
    cursor?: DocumentRequirementWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirements from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirements.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of DocumentRequirements.
     */
    distinct?: DocumentRequirementScalarFieldEnum | DocumentRequirementScalarFieldEnum[]
  }

  /**
   * DocumentRequirement findFirstOrThrow
   */
  export type DocumentRequirementFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirement to fetch.
     */
    where?: DocumentRequirementWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirements to fetch.
     */
    orderBy?: DocumentRequirementOrderByWithRelationInput | DocumentRequirementOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for DocumentRequirements.
     */
    cursor?: DocumentRequirementWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirements from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirements.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of DocumentRequirements.
     */
    distinct?: DocumentRequirementScalarFieldEnum | DocumentRequirementScalarFieldEnum[]
  }

  /**
   * DocumentRequirement findMany
   */
  export type DocumentRequirementFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirements to fetch.
     */
    where?: DocumentRequirementWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirements to fetch.
     */
    orderBy?: DocumentRequirementOrderByWithRelationInput | DocumentRequirementOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing DocumentRequirements.
     */
    cursor?: DocumentRequirementWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirements from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirements.
     */
    skip?: number
    distinct?: DocumentRequirementScalarFieldEnum | DocumentRequirementScalarFieldEnum[]
  }

  /**
   * DocumentRequirement create
   */
  export type DocumentRequirementCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * The data needed to create a DocumentRequirement.
     */
    data: XOR<DocumentRequirementCreateInput, DocumentRequirementUncheckedCreateInput>
  }

  /**
   * DocumentRequirement createMany
   */
  export type DocumentRequirementCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many DocumentRequirements.
     */
    data: DocumentRequirementCreateManyInput | DocumentRequirementCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * DocumentRequirement createManyAndReturn
   */
  export type DocumentRequirementCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many DocumentRequirements.
     */
    data: DocumentRequirementCreateManyInput | DocumentRequirementCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * DocumentRequirement update
   */
  export type DocumentRequirementUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * The data needed to update a DocumentRequirement.
     */
    data: XOR<DocumentRequirementUpdateInput, DocumentRequirementUncheckedUpdateInput>
    /**
     * Choose, which DocumentRequirement to update.
     */
    where: DocumentRequirementWhereUniqueInput
  }

  /**
   * DocumentRequirement updateMany
   */
  export type DocumentRequirementUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update DocumentRequirements.
     */
    data: XOR<DocumentRequirementUpdateManyMutationInput, DocumentRequirementUncheckedUpdateManyInput>
    /**
     * Filter which DocumentRequirements to update
     */
    where?: DocumentRequirementWhereInput
  }

  /**
   * DocumentRequirement upsert
   */
  export type DocumentRequirementUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * The filter to search for the DocumentRequirement to update in case it exists.
     */
    where: DocumentRequirementWhereUniqueInput
    /**
     * In case the DocumentRequirement found by the `where` argument doesn't exist, create a new DocumentRequirement with this data.
     */
    create: XOR<DocumentRequirementCreateInput, DocumentRequirementUncheckedCreateInput>
    /**
     * In case the DocumentRequirement was found with the provided `where` argument, update it with this data.
     */
    update: XOR<DocumentRequirementUpdateInput, DocumentRequirementUncheckedUpdateInput>
  }

  /**
   * DocumentRequirement delete
   */
  export type DocumentRequirementDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
    /**
     * Filter which DocumentRequirement to delete.
     */
    where: DocumentRequirementWhereUniqueInput
  }

  /**
   * DocumentRequirement deleteMany
   */
  export type DocumentRequirementDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which DocumentRequirements to delete
     */
    where?: DocumentRequirementWhereInput
  }

  /**
   * DocumentRequirement.tierLevels
   */
  export type DocumentRequirement$tierLevelsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    where?: DocumentRequirementTierLevelWhereInput
    orderBy?: DocumentRequirementTierLevelOrderByWithRelationInput | DocumentRequirementTierLevelOrderByWithRelationInput[]
    cursor?: DocumentRequirementTierLevelWhereUniqueInput
    take?: number
    skip?: number
    distinct?: DocumentRequirementTierLevelScalarFieldEnum | DocumentRequirementTierLevelScalarFieldEnum[]
  }

  /**
   * DocumentRequirement without action
   */
  export type DocumentRequirementDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirement
     */
    select?: DocumentRequirementSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementInclude<ExtArgs> | null
  }


  /**
   * Model VerificationTier
   */

  export type AggregateVerificationTier = {
    _count: VerificationTierCountAggregateOutputType | null
    _avg: VerificationTierAvgAggregateOutputType | null
    _sum: VerificationTierSumAggregateOutputType | null
    _min: VerificationTierMinAggregateOutputType | null
    _max: VerificationTierMaxAggregateOutputType | null
  }

  export type VerificationTierAvgAggregateOutputType = {
    rank: number | null
  }

  export type VerificationTierSumAggregateOutputType = {
    rank: number | null
  }

  export type VerificationTierMinAggregateOutputType = {
    id: string | null
    clientId: string | null
    code: string | null
    name: string | null
    rank: number | null
    description: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VerificationTierMaxAggregateOutputType = {
    id: string | null
    clientId: string | null
    code: string | null
    name: string | null
    rank: number | null
    description: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type VerificationTierCountAggregateOutputType = {
    id: number
    clientId: number
    code: number
    name: number
    rank: number
    description: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type VerificationTierAvgAggregateInputType = {
    rank?: true
  }

  export type VerificationTierSumAggregateInputType = {
    rank?: true
  }

  export type VerificationTierMinAggregateInputType = {
    id?: true
    clientId?: true
    code?: true
    name?: true
    rank?: true
    description?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VerificationTierMaxAggregateInputType = {
    id?: true
    clientId?: true
    code?: true
    name?: true
    rank?: true
    description?: true
    createdAt?: true
    updatedAt?: true
  }

  export type VerificationTierCountAggregateInputType = {
    id?: true
    clientId?: true
    code?: true
    name?: true
    rank?: true
    description?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type VerificationTierAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VerificationTier to aggregate.
     */
    where?: VerificationTierWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VerificationTiers to fetch.
     */
    orderBy?: VerificationTierOrderByWithRelationInput | VerificationTierOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: VerificationTierWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VerificationTiers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VerificationTiers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned VerificationTiers
    **/
    _count?: true | VerificationTierCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: VerificationTierAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: VerificationTierSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: VerificationTierMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: VerificationTierMaxAggregateInputType
  }

  export type GetVerificationTierAggregateType<T extends VerificationTierAggregateArgs> = {
        [P in keyof T & keyof AggregateVerificationTier]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateVerificationTier[P]>
      : GetScalarType<T[P], AggregateVerificationTier[P]>
  }




  export type VerificationTierGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: VerificationTierWhereInput
    orderBy?: VerificationTierOrderByWithAggregationInput | VerificationTierOrderByWithAggregationInput[]
    by: VerificationTierScalarFieldEnum[] | VerificationTierScalarFieldEnum
    having?: VerificationTierScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: VerificationTierCountAggregateInputType | true
    _avg?: VerificationTierAvgAggregateInputType
    _sum?: VerificationTierSumAggregateInputType
    _min?: VerificationTierMinAggregateInputType
    _max?: VerificationTierMaxAggregateInputType
  }

  export type VerificationTierGroupByOutputType = {
    id: string
    clientId: string
    code: string
    name: string
    rank: number
    description: string | null
    createdAt: Date
    updatedAt: Date
    _count: VerificationTierCountAggregateOutputType | null
    _avg: VerificationTierAvgAggregateOutputType | null
    _sum: VerificationTierSumAggregateOutputType | null
    _min: VerificationTierMinAggregateOutputType | null
    _max: VerificationTierMaxAggregateOutputType | null
  }

  type GetVerificationTierGroupByPayload<T extends VerificationTierGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<VerificationTierGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof VerificationTierGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], VerificationTierGroupByOutputType[P]>
            : GetScalarType<T[P], VerificationTierGroupByOutputType[P]>
        }
      >
    >


  export type VerificationTierSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    code?: boolean
    name?: boolean
    rank?: boolean
    description?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    requirementLevels?: boolean | VerificationTier$requirementLevelsArgs<ExtArgs>
    kycCases?: boolean | VerificationTier$kycCasesArgs<ExtArgs>
    _count?: boolean | VerificationTierCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["verificationTier"]>

  export type VerificationTierSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    code?: boolean
    name?: boolean
    rank?: boolean
    description?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["verificationTier"]>

  export type VerificationTierSelectScalar = {
    id?: boolean
    clientId?: boolean
    code?: boolean
    name?: boolean
    rank?: boolean
    description?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type VerificationTierInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    requirementLevels?: boolean | VerificationTier$requirementLevelsArgs<ExtArgs>
    kycCases?: boolean | VerificationTier$kycCasesArgs<ExtArgs>
    _count?: boolean | VerificationTierCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type VerificationTierIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }

  export type $VerificationTierPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "VerificationTier"
    objects: {
      client: Prisma.$VetxClientPayload<ExtArgs>
      requirementLevels: Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>[]
      kycCases: Prisma.$KycCasePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      clientId: string
      code: string
      name: string
      rank: number
      description: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["verificationTier"]>
    composites: {}
  }

  type VerificationTierGetPayload<S extends boolean | null | undefined | VerificationTierDefaultArgs> = $Result.GetResult<Prisma.$VerificationTierPayload, S>

  type VerificationTierCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<VerificationTierFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: VerificationTierCountAggregateInputType | true
    }

  export interface VerificationTierDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['VerificationTier'], meta: { name: 'VerificationTier' } }
    /**
     * Find zero or one VerificationTier that matches the filter.
     * @param {VerificationTierFindUniqueArgs} args - Arguments to find a VerificationTier
     * @example
     * // Get one VerificationTier
     * const verificationTier = await prisma.verificationTier.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends VerificationTierFindUniqueArgs>(args: SelectSubset<T, VerificationTierFindUniqueArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one VerificationTier that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {VerificationTierFindUniqueOrThrowArgs} args - Arguments to find a VerificationTier
     * @example
     * // Get one VerificationTier
     * const verificationTier = await prisma.verificationTier.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends VerificationTierFindUniqueOrThrowArgs>(args: SelectSubset<T, VerificationTierFindUniqueOrThrowArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first VerificationTier that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierFindFirstArgs} args - Arguments to find a VerificationTier
     * @example
     * // Get one VerificationTier
     * const verificationTier = await prisma.verificationTier.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends VerificationTierFindFirstArgs>(args?: SelectSubset<T, VerificationTierFindFirstArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first VerificationTier that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierFindFirstOrThrowArgs} args - Arguments to find a VerificationTier
     * @example
     * // Get one VerificationTier
     * const verificationTier = await prisma.verificationTier.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends VerificationTierFindFirstOrThrowArgs>(args?: SelectSubset<T, VerificationTierFindFirstOrThrowArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more VerificationTiers that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all VerificationTiers
     * const verificationTiers = await prisma.verificationTier.findMany()
     * 
     * // Get first 10 VerificationTiers
     * const verificationTiers = await prisma.verificationTier.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const verificationTierWithIdOnly = await prisma.verificationTier.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends VerificationTierFindManyArgs>(args?: SelectSubset<T, VerificationTierFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a VerificationTier.
     * @param {VerificationTierCreateArgs} args - Arguments to create a VerificationTier.
     * @example
     * // Create one VerificationTier
     * const VerificationTier = await prisma.verificationTier.create({
     *   data: {
     *     // ... data to create a VerificationTier
     *   }
     * })
     * 
     */
    create<T extends VerificationTierCreateArgs>(args: SelectSubset<T, VerificationTierCreateArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many VerificationTiers.
     * @param {VerificationTierCreateManyArgs} args - Arguments to create many VerificationTiers.
     * @example
     * // Create many VerificationTiers
     * const verificationTier = await prisma.verificationTier.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends VerificationTierCreateManyArgs>(args?: SelectSubset<T, VerificationTierCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many VerificationTiers and returns the data saved in the database.
     * @param {VerificationTierCreateManyAndReturnArgs} args - Arguments to create many VerificationTiers.
     * @example
     * // Create many VerificationTiers
     * const verificationTier = await prisma.verificationTier.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many VerificationTiers and only return the `id`
     * const verificationTierWithIdOnly = await prisma.verificationTier.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends VerificationTierCreateManyAndReturnArgs>(args?: SelectSubset<T, VerificationTierCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a VerificationTier.
     * @param {VerificationTierDeleteArgs} args - Arguments to delete one VerificationTier.
     * @example
     * // Delete one VerificationTier
     * const VerificationTier = await prisma.verificationTier.delete({
     *   where: {
     *     // ... filter to delete one VerificationTier
     *   }
     * })
     * 
     */
    delete<T extends VerificationTierDeleteArgs>(args: SelectSubset<T, VerificationTierDeleteArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one VerificationTier.
     * @param {VerificationTierUpdateArgs} args - Arguments to update one VerificationTier.
     * @example
     * // Update one VerificationTier
     * const verificationTier = await prisma.verificationTier.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends VerificationTierUpdateArgs>(args: SelectSubset<T, VerificationTierUpdateArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more VerificationTiers.
     * @param {VerificationTierDeleteManyArgs} args - Arguments to filter VerificationTiers to delete.
     * @example
     * // Delete a few VerificationTiers
     * const { count } = await prisma.verificationTier.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends VerificationTierDeleteManyArgs>(args?: SelectSubset<T, VerificationTierDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more VerificationTiers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many VerificationTiers
     * const verificationTier = await prisma.verificationTier.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends VerificationTierUpdateManyArgs>(args: SelectSubset<T, VerificationTierUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one VerificationTier.
     * @param {VerificationTierUpsertArgs} args - Arguments to update or create a VerificationTier.
     * @example
     * // Update or create a VerificationTier
     * const verificationTier = await prisma.verificationTier.upsert({
     *   create: {
     *     // ... data to create a VerificationTier
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the VerificationTier we want to update
     *   }
     * })
     */
    upsert<T extends VerificationTierUpsertArgs>(args: SelectSubset<T, VerificationTierUpsertArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of VerificationTiers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierCountArgs} args - Arguments to filter VerificationTiers to count.
     * @example
     * // Count the number of VerificationTiers
     * const count = await prisma.verificationTier.count({
     *   where: {
     *     // ... the filter for the VerificationTiers we want to count
     *   }
     * })
    **/
    count<T extends VerificationTierCountArgs>(
      args?: Subset<T, VerificationTierCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], VerificationTierCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a VerificationTier.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends VerificationTierAggregateArgs>(args: Subset<T, VerificationTierAggregateArgs>): Prisma.PrismaPromise<GetVerificationTierAggregateType<T>>

    /**
     * Group by VerificationTier.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {VerificationTierGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends VerificationTierGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: VerificationTierGroupByArgs['orderBy'] }
        : { orderBy?: VerificationTierGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, VerificationTierGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetVerificationTierGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the VerificationTier model
   */
  readonly fields: VerificationTierFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for VerificationTier.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__VerificationTierClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    client<T extends VetxClientDefaultArgs<ExtArgs> = {}>(args?: Subset<T, VetxClientDefaultArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    requirementLevels<T extends VerificationTier$requirementLevelsArgs<ExtArgs> = {}>(args?: Subset<T, VerificationTier$requirementLevelsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findMany"> | Null>
    kycCases<T extends VerificationTier$kycCasesArgs<ExtArgs> = {}>(args?: Subset<T, VerificationTier$kycCasesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the VerificationTier model
   */ 
  interface VerificationTierFieldRefs {
    readonly id: FieldRef<"VerificationTier", 'String'>
    readonly clientId: FieldRef<"VerificationTier", 'String'>
    readonly code: FieldRef<"VerificationTier", 'String'>
    readonly name: FieldRef<"VerificationTier", 'String'>
    readonly rank: FieldRef<"VerificationTier", 'Int'>
    readonly description: FieldRef<"VerificationTier", 'String'>
    readonly createdAt: FieldRef<"VerificationTier", 'DateTime'>
    readonly updatedAt: FieldRef<"VerificationTier", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * VerificationTier findUnique
   */
  export type VerificationTierFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * Filter, which VerificationTier to fetch.
     */
    where: VerificationTierWhereUniqueInput
  }

  /**
   * VerificationTier findUniqueOrThrow
   */
  export type VerificationTierFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * Filter, which VerificationTier to fetch.
     */
    where: VerificationTierWhereUniqueInput
  }

  /**
   * VerificationTier findFirst
   */
  export type VerificationTierFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * Filter, which VerificationTier to fetch.
     */
    where?: VerificationTierWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VerificationTiers to fetch.
     */
    orderBy?: VerificationTierOrderByWithRelationInput | VerificationTierOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VerificationTiers.
     */
    cursor?: VerificationTierWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VerificationTiers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VerificationTiers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VerificationTiers.
     */
    distinct?: VerificationTierScalarFieldEnum | VerificationTierScalarFieldEnum[]
  }

  /**
   * VerificationTier findFirstOrThrow
   */
  export type VerificationTierFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * Filter, which VerificationTier to fetch.
     */
    where?: VerificationTierWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VerificationTiers to fetch.
     */
    orderBy?: VerificationTierOrderByWithRelationInput | VerificationTierOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for VerificationTiers.
     */
    cursor?: VerificationTierWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VerificationTiers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VerificationTiers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of VerificationTiers.
     */
    distinct?: VerificationTierScalarFieldEnum | VerificationTierScalarFieldEnum[]
  }

  /**
   * VerificationTier findMany
   */
  export type VerificationTierFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * Filter, which VerificationTiers to fetch.
     */
    where?: VerificationTierWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of VerificationTiers to fetch.
     */
    orderBy?: VerificationTierOrderByWithRelationInput | VerificationTierOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing VerificationTiers.
     */
    cursor?: VerificationTierWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` VerificationTiers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` VerificationTiers.
     */
    skip?: number
    distinct?: VerificationTierScalarFieldEnum | VerificationTierScalarFieldEnum[]
  }

  /**
   * VerificationTier create
   */
  export type VerificationTierCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * The data needed to create a VerificationTier.
     */
    data: XOR<VerificationTierCreateInput, VerificationTierUncheckedCreateInput>
  }

  /**
   * VerificationTier createMany
   */
  export type VerificationTierCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many VerificationTiers.
     */
    data: VerificationTierCreateManyInput | VerificationTierCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * VerificationTier createManyAndReturn
   */
  export type VerificationTierCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many VerificationTiers.
     */
    data: VerificationTierCreateManyInput | VerificationTierCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * VerificationTier update
   */
  export type VerificationTierUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * The data needed to update a VerificationTier.
     */
    data: XOR<VerificationTierUpdateInput, VerificationTierUncheckedUpdateInput>
    /**
     * Choose, which VerificationTier to update.
     */
    where: VerificationTierWhereUniqueInput
  }

  /**
   * VerificationTier updateMany
   */
  export type VerificationTierUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update VerificationTiers.
     */
    data: XOR<VerificationTierUpdateManyMutationInput, VerificationTierUncheckedUpdateManyInput>
    /**
     * Filter which VerificationTiers to update
     */
    where?: VerificationTierWhereInput
  }

  /**
   * VerificationTier upsert
   */
  export type VerificationTierUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * The filter to search for the VerificationTier to update in case it exists.
     */
    where: VerificationTierWhereUniqueInput
    /**
     * In case the VerificationTier found by the `where` argument doesn't exist, create a new VerificationTier with this data.
     */
    create: XOR<VerificationTierCreateInput, VerificationTierUncheckedCreateInput>
    /**
     * In case the VerificationTier was found with the provided `where` argument, update it with this data.
     */
    update: XOR<VerificationTierUpdateInput, VerificationTierUncheckedUpdateInput>
  }

  /**
   * VerificationTier delete
   */
  export type VerificationTierDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    /**
     * Filter which VerificationTier to delete.
     */
    where: VerificationTierWhereUniqueInput
  }

  /**
   * VerificationTier deleteMany
   */
  export type VerificationTierDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which VerificationTiers to delete
     */
    where?: VerificationTierWhereInput
  }

  /**
   * VerificationTier.requirementLevels
   */
  export type VerificationTier$requirementLevelsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    where?: DocumentRequirementTierLevelWhereInput
    orderBy?: DocumentRequirementTierLevelOrderByWithRelationInput | DocumentRequirementTierLevelOrderByWithRelationInput[]
    cursor?: DocumentRequirementTierLevelWhereUniqueInput
    take?: number
    skip?: number
    distinct?: DocumentRequirementTierLevelScalarFieldEnum | DocumentRequirementTierLevelScalarFieldEnum[]
  }

  /**
   * VerificationTier.kycCases
   */
  export type VerificationTier$kycCasesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    where?: KycCaseWhereInput
    orderBy?: KycCaseOrderByWithRelationInput | KycCaseOrderByWithRelationInput[]
    cursor?: KycCaseWhereUniqueInput
    take?: number
    skip?: number
    distinct?: KycCaseScalarFieldEnum | KycCaseScalarFieldEnum[]
  }

  /**
   * VerificationTier without action
   */
  export type VerificationTierDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
  }


  /**
   * Model DocumentRequirementTierLevel
   */

  export type AggregateDocumentRequirementTierLevel = {
    _count: DocumentRequirementTierLevelCountAggregateOutputType | null
    _min: DocumentRequirementTierLevelMinAggregateOutputType | null
    _max: DocumentRequirementTierLevelMaxAggregateOutputType | null
  }

  export type DocumentRequirementTierLevelMinAggregateOutputType = {
    id: string | null
    requirementId: string | null
    tierId: string | null
    level: $Enums.RequirementLevel | null
  }

  export type DocumentRequirementTierLevelMaxAggregateOutputType = {
    id: string | null
    requirementId: string | null
    tierId: string | null
    level: $Enums.RequirementLevel | null
  }

  export type DocumentRequirementTierLevelCountAggregateOutputType = {
    id: number
    requirementId: number
    tierId: number
    level: number
    _all: number
  }


  export type DocumentRequirementTierLevelMinAggregateInputType = {
    id?: true
    requirementId?: true
    tierId?: true
    level?: true
  }

  export type DocumentRequirementTierLevelMaxAggregateInputType = {
    id?: true
    requirementId?: true
    tierId?: true
    level?: true
  }

  export type DocumentRequirementTierLevelCountAggregateInputType = {
    id?: true
    requirementId?: true
    tierId?: true
    level?: true
    _all?: true
  }

  export type DocumentRequirementTierLevelAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which DocumentRequirementTierLevel to aggregate.
     */
    where?: DocumentRequirementTierLevelWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirementTierLevels to fetch.
     */
    orderBy?: DocumentRequirementTierLevelOrderByWithRelationInput | DocumentRequirementTierLevelOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: DocumentRequirementTierLevelWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirementTierLevels from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirementTierLevels.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned DocumentRequirementTierLevels
    **/
    _count?: true | DocumentRequirementTierLevelCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: DocumentRequirementTierLevelMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: DocumentRequirementTierLevelMaxAggregateInputType
  }

  export type GetDocumentRequirementTierLevelAggregateType<T extends DocumentRequirementTierLevelAggregateArgs> = {
        [P in keyof T & keyof AggregateDocumentRequirementTierLevel]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateDocumentRequirementTierLevel[P]>
      : GetScalarType<T[P], AggregateDocumentRequirementTierLevel[P]>
  }




  export type DocumentRequirementTierLevelGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: DocumentRequirementTierLevelWhereInput
    orderBy?: DocumentRequirementTierLevelOrderByWithAggregationInput | DocumentRequirementTierLevelOrderByWithAggregationInput[]
    by: DocumentRequirementTierLevelScalarFieldEnum[] | DocumentRequirementTierLevelScalarFieldEnum
    having?: DocumentRequirementTierLevelScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: DocumentRequirementTierLevelCountAggregateInputType | true
    _min?: DocumentRequirementTierLevelMinAggregateInputType
    _max?: DocumentRequirementTierLevelMaxAggregateInputType
  }

  export type DocumentRequirementTierLevelGroupByOutputType = {
    id: string
    requirementId: string
    tierId: string
    level: $Enums.RequirementLevel
    _count: DocumentRequirementTierLevelCountAggregateOutputType | null
    _min: DocumentRequirementTierLevelMinAggregateOutputType | null
    _max: DocumentRequirementTierLevelMaxAggregateOutputType | null
  }

  type GetDocumentRequirementTierLevelGroupByPayload<T extends DocumentRequirementTierLevelGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<DocumentRequirementTierLevelGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof DocumentRequirementTierLevelGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], DocumentRequirementTierLevelGroupByOutputType[P]>
            : GetScalarType<T[P], DocumentRequirementTierLevelGroupByOutputType[P]>
        }
      >
    >


  export type DocumentRequirementTierLevelSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    requirementId?: boolean
    tierId?: boolean
    level?: boolean
    requirement?: boolean | DocumentRequirementDefaultArgs<ExtArgs>
    tier?: boolean | VerificationTierDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["documentRequirementTierLevel"]>

  export type DocumentRequirementTierLevelSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    requirementId?: boolean
    tierId?: boolean
    level?: boolean
    requirement?: boolean | DocumentRequirementDefaultArgs<ExtArgs>
    tier?: boolean | VerificationTierDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["documentRequirementTierLevel"]>

  export type DocumentRequirementTierLevelSelectScalar = {
    id?: boolean
    requirementId?: boolean
    tierId?: boolean
    level?: boolean
  }

  export type DocumentRequirementTierLevelInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    requirement?: boolean | DocumentRequirementDefaultArgs<ExtArgs>
    tier?: boolean | VerificationTierDefaultArgs<ExtArgs>
  }
  export type DocumentRequirementTierLevelIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    requirement?: boolean | DocumentRequirementDefaultArgs<ExtArgs>
    tier?: boolean | VerificationTierDefaultArgs<ExtArgs>
  }

  export type $DocumentRequirementTierLevelPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "DocumentRequirementTierLevel"
    objects: {
      requirement: Prisma.$DocumentRequirementPayload<ExtArgs>
      tier: Prisma.$VerificationTierPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      requirementId: string
      tierId: string
      level: $Enums.RequirementLevel
    }, ExtArgs["result"]["documentRequirementTierLevel"]>
    composites: {}
  }

  type DocumentRequirementTierLevelGetPayload<S extends boolean | null | undefined | DocumentRequirementTierLevelDefaultArgs> = $Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload, S>

  type DocumentRequirementTierLevelCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<DocumentRequirementTierLevelFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: DocumentRequirementTierLevelCountAggregateInputType | true
    }

  export interface DocumentRequirementTierLevelDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['DocumentRequirementTierLevel'], meta: { name: 'DocumentRequirementTierLevel' } }
    /**
     * Find zero or one DocumentRequirementTierLevel that matches the filter.
     * @param {DocumentRequirementTierLevelFindUniqueArgs} args - Arguments to find a DocumentRequirementTierLevel
     * @example
     * // Get one DocumentRequirementTierLevel
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends DocumentRequirementTierLevelFindUniqueArgs>(args: SelectSubset<T, DocumentRequirementTierLevelFindUniqueArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one DocumentRequirementTierLevel that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {DocumentRequirementTierLevelFindUniqueOrThrowArgs} args - Arguments to find a DocumentRequirementTierLevel
     * @example
     * // Get one DocumentRequirementTierLevel
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends DocumentRequirementTierLevelFindUniqueOrThrowArgs>(args: SelectSubset<T, DocumentRequirementTierLevelFindUniqueOrThrowArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first DocumentRequirementTierLevel that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelFindFirstArgs} args - Arguments to find a DocumentRequirementTierLevel
     * @example
     * // Get one DocumentRequirementTierLevel
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends DocumentRequirementTierLevelFindFirstArgs>(args?: SelectSubset<T, DocumentRequirementTierLevelFindFirstArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first DocumentRequirementTierLevel that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelFindFirstOrThrowArgs} args - Arguments to find a DocumentRequirementTierLevel
     * @example
     * // Get one DocumentRequirementTierLevel
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends DocumentRequirementTierLevelFindFirstOrThrowArgs>(args?: SelectSubset<T, DocumentRequirementTierLevelFindFirstOrThrowArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more DocumentRequirementTierLevels that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all DocumentRequirementTierLevels
     * const documentRequirementTierLevels = await prisma.documentRequirementTierLevel.findMany()
     * 
     * // Get first 10 DocumentRequirementTierLevels
     * const documentRequirementTierLevels = await prisma.documentRequirementTierLevel.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const documentRequirementTierLevelWithIdOnly = await prisma.documentRequirementTierLevel.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends DocumentRequirementTierLevelFindManyArgs>(args?: SelectSubset<T, DocumentRequirementTierLevelFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a DocumentRequirementTierLevel.
     * @param {DocumentRequirementTierLevelCreateArgs} args - Arguments to create a DocumentRequirementTierLevel.
     * @example
     * // Create one DocumentRequirementTierLevel
     * const DocumentRequirementTierLevel = await prisma.documentRequirementTierLevel.create({
     *   data: {
     *     // ... data to create a DocumentRequirementTierLevel
     *   }
     * })
     * 
     */
    create<T extends DocumentRequirementTierLevelCreateArgs>(args: SelectSubset<T, DocumentRequirementTierLevelCreateArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many DocumentRequirementTierLevels.
     * @param {DocumentRequirementTierLevelCreateManyArgs} args - Arguments to create many DocumentRequirementTierLevels.
     * @example
     * // Create many DocumentRequirementTierLevels
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends DocumentRequirementTierLevelCreateManyArgs>(args?: SelectSubset<T, DocumentRequirementTierLevelCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many DocumentRequirementTierLevels and returns the data saved in the database.
     * @param {DocumentRequirementTierLevelCreateManyAndReturnArgs} args - Arguments to create many DocumentRequirementTierLevels.
     * @example
     * // Create many DocumentRequirementTierLevels
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many DocumentRequirementTierLevels and only return the `id`
     * const documentRequirementTierLevelWithIdOnly = await prisma.documentRequirementTierLevel.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends DocumentRequirementTierLevelCreateManyAndReturnArgs>(args?: SelectSubset<T, DocumentRequirementTierLevelCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a DocumentRequirementTierLevel.
     * @param {DocumentRequirementTierLevelDeleteArgs} args - Arguments to delete one DocumentRequirementTierLevel.
     * @example
     * // Delete one DocumentRequirementTierLevel
     * const DocumentRequirementTierLevel = await prisma.documentRequirementTierLevel.delete({
     *   where: {
     *     // ... filter to delete one DocumentRequirementTierLevel
     *   }
     * })
     * 
     */
    delete<T extends DocumentRequirementTierLevelDeleteArgs>(args: SelectSubset<T, DocumentRequirementTierLevelDeleteArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one DocumentRequirementTierLevel.
     * @param {DocumentRequirementTierLevelUpdateArgs} args - Arguments to update one DocumentRequirementTierLevel.
     * @example
     * // Update one DocumentRequirementTierLevel
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends DocumentRequirementTierLevelUpdateArgs>(args: SelectSubset<T, DocumentRequirementTierLevelUpdateArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more DocumentRequirementTierLevels.
     * @param {DocumentRequirementTierLevelDeleteManyArgs} args - Arguments to filter DocumentRequirementTierLevels to delete.
     * @example
     * // Delete a few DocumentRequirementTierLevels
     * const { count } = await prisma.documentRequirementTierLevel.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends DocumentRequirementTierLevelDeleteManyArgs>(args?: SelectSubset<T, DocumentRequirementTierLevelDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more DocumentRequirementTierLevels.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many DocumentRequirementTierLevels
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends DocumentRequirementTierLevelUpdateManyArgs>(args: SelectSubset<T, DocumentRequirementTierLevelUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one DocumentRequirementTierLevel.
     * @param {DocumentRequirementTierLevelUpsertArgs} args - Arguments to update or create a DocumentRequirementTierLevel.
     * @example
     * // Update or create a DocumentRequirementTierLevel
     * const documentRequirementTierLevel = await prisma.documentRequirementTierLevel.upsert({
     *   create: {
     *     // ... data to create a DocumentRequirementTierLevel
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the DocumentRequirementTierLevel we want to update
     *   }
     * })
     */
    upsert<T extends DocumentRequirementTierLevelUpsertArgs>(args: SelectSubset<T, DocumentRequirementTierLevelUpsertArgs<ExtArgs>>): Prisma__DocumentRequirementTierLevelClient<$Result.GetResult<Prisma.$DocumentRequirementTierLevelPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of DocumentRequirementTierLevels.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelCountArgs} args - Arguments to filter DocumentRequirementTierLevels to count.
     * @example
     * // Count the number of DocumentRequirementTierLevels
     * const count = await prisma.documentRequirementTierLevel.count({
     *   where: {
     *     // ... the filter for the DocumentRequirementTierLevels we want to count
     *   }
     * })
    **/
    count<T extends DocumentRequirementTierLevelCountArgs>(
      args?: Subset<T, DocumentRequirementTierLevelCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], DocumentRequirementTierLevelCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a DocumentRequirementTierLevel.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends DocumentRequirementTierLevelAggregateArgs>(args: Subset<T, DocumentRequirementTierLevelAggregateArgs>): Prisma.PrismaPromise<GetDocumentRequirementTierLevelAggregateType<T>>

    /**
     * Group by DocumentRequirementTierLevel.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DocumentRequirementTierLevelGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends DocumentRequirementTierLevelGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: DocumentRequirementTierLevelGroupByArgs['orderBy'] }
        : { orderBy?: DocumentRequirementTierLevelGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, DocumentRequirementTierLevelGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDocumentRequirementTierLevelGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the DocumentRequirementTierLevel model
   */
  readonly fields: DocumentRequirementTierLevelFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for DocumentRequirementTierLevel.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__DocumentRequirementTierLevelClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    requirement<T extends DocumentRequirementDefaultArgs<ExtArgs> = {}>(args?: Subset<T, DocumentRequirementDefaultArgs<ExtArgs>>): Prisma__DocumentRequirementClient<$Result.GetResult<Prisma.$DocumentRequirementPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    tier<T extends VerificationTierDefaultArgs<ExtArgs> = {}>(args?: Subset<T, VerificationTierDefaultArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the DocumentRequirementTierLevel model
   */ 
  interface DocumentRequirementTierLevelFieldRefs {
    readonly id: FieldRef<"DocumentRequirementTierLevel", 'String'>
    readonly requirementId: FieldRef<"DocumentRequirementTierLevel", 'String'>
    readonly tierId: FieldRef<"DocumentRequirementTierLevel", 'String'>
    readonly level: FieldRef<"DocumentRequirementTierLevel", 'RequirementLevel'>
  }
    

  // Custom InputTypes
  /**
   * DocumentRequirementTierLevel findUnique
   */
  export type DocumentRequirementTierLevelFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirementTierLevel to fetch.
     */
    where: DocumentRequirementTierLevelWhereUniqueInput
  }

  /**
   * DocumentRequirementTierLevel findUniqueOrThrow
   */
  export type DocumentRequirementTierLevelFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirementTierLevel to fetch.
     */
    where: DocumentRequirementTierLevelWhereUniqueInput
  }

  /**
   * DocumentRequirementTierLevel findFirst
   */
  export type DocumentRequirementTierLevelFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirementTierLevel to fetch.
     */
    where?: DocumentRequirementTierLevelWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirementTierLevels to fetch.
     */
    orderBy?: DocumentRequirementTierLevelOrderByWithRelationInput | DocumentRequirementTierLevelOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for DocumentRequirementTierLevels.
     */
    cursor?: DocumentRequirementTierLevelWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirementTierLevels from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirementTierLevels.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of DocumentRequirementTierLevels.
     */
    distinct?: DocumentRequirementTierLevelScalarFieldEnum | DocumentRequirementTierLevelScalarFieldEnum[]
  }

  /**
   * DocumentRequirementTierLevel findFirstOrThrow
   */
  export type DocumentRequirementTierLevelFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirementTierLevel to fetch.
     */
    where?: DocumentRequirementTierLevelWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirementTierLevels to fetch.
     */
    orderBy?: DocumentRequirementTierLevelOrderByWithRelationInput | DocumentRequirementTierLevelOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for DocumentRequirementTierLevels.
     */
    cursor?: DocumentRequirementTierLevelWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirementTierLevels from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirementTierLevels.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of DocumentRequirementTierLevels.
     */
    distinct?: DocumentRequirementTierLevelScalarFieldEnum | DocumentRequirementTierLevelScalarFieldEnum[]
  }

  /**
   * DocumentRequirementTierLevel findMany
   */
  export type DocumentRequirementTierLevelFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * Filter, which DocumentRequirementTierLevels to fetch.
     */
    where?: DocumentRequirementTierLevelWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DocumentRequirementTierLevels to fetch.
     */
    orderBy?: DocumentRequirementTierLevelOrderByWithRelationInput | DocumentRequirementTierLevelOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing DocumentRequirementTierLevels.
     */
    cursor?: DocumentRequirementTierLevelWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DocumentRequirementTierLevels from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DocumentRequirementTierLevels.
     */
    skip?: number
    distinct?: DocumentRequirementTierLevelScalarFieldEnum | DocumentRequirementTierLevelScalarFieldEnum[]
  }

  /**
   * DocumentRequirementTierLevel create
   */
  export type DocumentRequirementTierLevelCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * The data needed to create a DocumentRequirementTierLevel.
     */
    data: XOR<DocumentRequirementTierLevelCreateInput, DocumentRequirementTierLevelUncheckedCreateInput>
  }

  /**
   * DocumentRequirementTierLevel createMany
   */
  export type DocumentRequirementTierLevelCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many DocumentRequirementTierLevels.
     */
    data: DocumentRequirementTierLevelCreateManyInput | DocumentRequirementTierLevelCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * DocumentRequirementTierLevel createManyAndReturn
   */
  export type DocumentRequirementTierLevelCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many DocumentRequirementTierLevels.
     */
    data: DocumentRequirementTierLevelCreateManyInput | DocumentRequirementTierLevelCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * DocumentRequirementTierLevel update
   */
  export type DocumentRequirementTierLevelUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * The data needed to update a DocumentRequirementTierLevel.
     */
    data: XOR<DocumentRequirementTierLevelUpdateInput, DocumentRequirementTierLevelUncheckedUpdateInput>
    /**
     * Choose, which DocumentRequirementTierLevel to update.
     */
    where: DocumentRequirementTierLevelWhereUniqueInput
  }

  /**
   * DocumentRequirementTierLevel updateMany
   */
  export type DocumentRequirementTierLevelUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update DocumentRequirementTierLevels.
     */
    data: XOR<DocumentRequirementTierLevelUpdateManyMutationInput, DocumentRequirementTierLevelUncheckedUpdateManyInput>
    /**
     * Filter which DocumentRequirementTierLevels to update
     */
    where?: DocumentRequirementTierLevelWhereInput
  }

  /**
   * DocumentRequirementTierLevel upsert
   */
  export type DocumentRequirementTierLevelUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * The filter to search for the DocumentRequirementTierLevel to update in case it exists.
     */
    where: DocumentRequirementTierLevelWhereUniqueInput
    /**
     * In case the DocumentRequirementTierLevel found by the `where` argument doesn't exist, create a new DocumentRequirementTierLevel with this data.
     */
    create: XOR<DocumentRequirementTierLevelCreateInput, DocumentRequirementTierLevelUncheckedCreateInput>
    /**
     * In case the DocumentRequirementTierLevel was found with the provided `where` argument, update it with this data.
     */
    update: XOR<DocumentRequirementTierLevelUpdateInput, DocumentRequirementTierLevelUncheckedUpdateInput>
  }

  /**
   * DocumentRequirementTierLevel delete
   */
  export type DocumentRequirementTierLevelDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
    /**
     * Filter which DocumentRequirementTierLevel to delete.
     */
    where: DocumentRequirementTierLevelWhereUniqueInput
  }

  /**
   * DocumentRequirementTierLevel deleteMany
   */
  export type DocumentRequirementTierLevelDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which DocumentRequirementTierLevels to delete
     */
    where?: DocumentRequirementTierLevelWhereInput
  }

  /**
   * DocumentRequirementTierLevel without action
   */
  export type DocumentRequirementTierLevelDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DocumentRequirementTierLevel
     */
    select?: DocumentRequirementTierLevelSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: DocumentRequirementTierLevelInclude<ExtArgs> | null
  }


  /**
   * Model WebhookEndpoint
   */

  export type AggregateWebhookEndpoint = {
    _count: WebhookEndpointCountAggregateOutputType | null
    _min: WebhookEndpointMinAggregateOutputType | null
    _max: WebhookEndpointMaxAggregateOutputType | null
  }

  export type WebhookEndpointMinAggregateOutputType = {
    id: string | null
    clientId: string | null
    url: string | null
    secret: string | null
    description: string | null
    isActive: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type WebhookEndpointMaxAggregateOutputType = {
    id: string | null
    clientId: string | null
    url: string | null
    secret: string | null
    description: string | null
    isActive: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type WebhookEndpointCountAggregateOutputType = {
    id: number
    clientId: number
    url: number
    secret: number
    description: number
    events: number
    isActive: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type WebhookEndpointMinAggregateInputType = {
    id?: true
    clientId?: true
    url?: true
    secret?: true
    description?: true
    isActive?: true
    createdAt?: true
    updatedAt?: true
  }

  export type WebhookEndpointMaxAggregateInputType = {
    id?: true
    clientId?: true
    url?: true
    secret?: true
    description?: true
    isActive?: true
    createdAt?: true
    updatedAt?: true
  }

  export type WebhookEndpointCountAggregateInputType = {
    id?: true
    clientId?: true
    url?: true
    secret?: true
    description?: true
    events?: true
    isActive?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type WebhookEndpointAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WebhookEndpoint to aggregate.
     */
    where?: WebhookEndpointWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookEndpoints to fetch.
     */
    orderBy?: WebhookEndpointOrderByWithRelationInput | WebhookEndpointOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: WebhookEndpointWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookEndpoints from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookEndpoints.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned WebhookEndpoints
    **/
    _count?: true | WebhookEndpointCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: WebhookEndpointMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: WebhookEndpointMaxAggregateInputType
  }

  export type GetWebhookEndpointAggregateType<T extends WebhookEndpointAggregateArgs> = {
        [P in keyof T & keyof AggregateWebhookEndpoint]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateWebhookEndpoint[P]>
      : GetScalarType<T[P], AggregateWebhookEndpoint[P]>
  }




  export type WebhookEndpointGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WebhookEndpointWhereInput
    orderBy?: WebhookEndpointOrderByWithAggregationInput | WebhookEndpointOrderByWithAggregationInput[]
    by: WebhookEndpointScalarFieldEnum[] | WebhookEndpointScalarFieldEnum
    having?: WebhookEndpointScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: WebhookEndpointCountAggregateInputType | true
    _min?: WebhookEndpointMinAggregateInputType
    _max?: WebhookEndpointMaxAggregateInputType
  }

  export type WebhookEndpointGroupByOutputType = {
    id: string
    clientId: string
    url: string
    secret: string
    description: string | null
    events: string[]
    isActive: boolean
    createdAt: Date
    updatedAt: Date
    _count: WebhookEndpointCountAggregateOutputType | null
    _min: WebhookEndpointMinAggregateOutputType | null
    _max: WebhookEndpointMaxAggregateOutputType | null
  }

  type GetWebhookEndpointGroupByPayload<T extends WebhookEndpointGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<WebhookEndpointGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof WebhookEndpointGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], WebhookEndpointGroupByOutputType[P]>
            : GetScalarType<T[P], WebhookEndpointGroupByOutputType[P]>
        }
      >
    >


  export type WebhookEndpointSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    url?: boolean
    secret?: boolean
    description?: boolean
    events?: boolean
    isActive?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    deliveries?: boolean | WebhookEndpoint$deliveriesArgs<ExtArgs>
    _count?: boolean | WebhookEndpointCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["webhookEndpoint"]>

  export type WebhookEndpointSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    url?: boolean
    secret?: boolean
    description?: boolean
    events?: boolean
    isActive?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["webhookEndpoint"]>

  export type WebhookEndpointSelectScalar = {
    id?: boolean
    clientId?: boolean
    url?: boolean
    secret?: boolean
    description?: boolean
    events?: boolean
    isActive?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type WebhookEndpointInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    deliveries?: boolean | WebhookEndpoint$deliveriesArgs<ExtArgs>
    _count?: boolean | WebhookEndpointCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type WebhookEndpointIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
  }

  export type $WebhookEndpointPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "WebhookEndpoint"
    objects: {
      client: Prisma.$VetxClientPayload<ExtArgs>
      deliveries: Prisma.$WebhookDeliveryPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      clientId: string
      url: string
      secret: string
      description: string | null
      events: string[]
      isActive: boolean
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["webhookEndpoint"]>
    composites: {}
  }

  type WebhookEndpointGetPayload<S extends boolean | null | undefined | WebhookEndpointDefaultArgs> = $Result.GetResult<Prisma.$WebhookEndpointPayload, S>

  type WebhookEndpointCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<WebhookEndpointFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: WebhookEndpointCountAggregateInputType | true
    }

  export interface WebhookEndpointDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['WebhookEndpoint'], meta: { name: 'WebhookEndpoint' } }
    /**
     * Find zero or one WebhookEndpoint that matches the filter.
     * @param {WebhookEndpointFindUniqueArgs} args - Arguments to find a WebhookEndpoint
     * @example
     * // Get one WebhookEndpoint
     * const webhookEndpoint = await prisma.webhookEndpoint.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends WebhookEndpointFindUniqueArgs>(args: SelectSubset<T, WebhookEndpointFindUniqueArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one WebhookEndpoint that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {WebhookEndpointFindUniqueOrThrowArgs} args - Arguments to find a WebhookEndpoint
     * @example
     * // Get one WebhookEndpoint
     * const webhookEndpoint = await prisma.webhookEndpoint.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends WebhookEndpointFindUniqueOrThrowArgs>(args: SelectSubset<T, WebhookEndpointFindUniqueOrThrowArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first WebhookEndpoint that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointFindFirstArgs} args - Arguments to find a WebhookEndpoint
     * @example
     * // Get one WebhookEndpoint
     * const webhookEndpoint = await prisma.webhookEndpoint.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends WebhookEndpointFindFirstArgs>(args?: SelectSubset<T, WebhookEndpointFindFirstArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first WebhookEndpoint that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointFindFirstOrThrowArgs} args - Arguments to find a WebhookEndpoint
     * @example
     * // Get one WebhookEndpoint
     * const webhookEndpoint = await prisma.webhookEndpoint.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends WebhookEndpointFindFirstOrThrowArgs>(args?: SelectSubset<T, WebhookEndpointFindFirstOrThrowArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more WebhookEndpoints that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all WebhookEndpoints
     * const webhookEndpoints = await prisma.webhookEndpoint.findMany()
     * 
     * // Get first 10 WebhookEndpoints
     * const webhookEndpoints = await prisma.webhookEndpoint.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const webhookEndpointWithIdOnly = await prisma.webhookEndpoint.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends WebhookEndpointFindManyArgs>(args?: SelectSubset<T, WebhookEndpointFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a WebhookEndpoint.
     * @param {WebhookEndpointCreateArgs} args - Arguments to create a WebhookEndpoint.
     * @example
     * // Create one WebhookEndpoint
     * const WebhookEndpoint = await prisma.webhookEndpoint.create({
     *   data: {
     *     // ... data to create a WebhookEndpoint
     *   }
     * })
     * 
     */
    create<T extends WebhookEndpointCreateArgs>(args: SelectSubset<T, WebhookEndpointCreateArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many WebhookEndpoints.
     * @param {WebhookEndpointCreateManyArgs} args - Arguments to create many WebhookEndpoints.
     * @example
     * // Create many WebhookEndpoints
     * const webhookEndpoint = await prisma.webhookEndpoint.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends WebhookEndpointCreateManyArgs>(args?: SelectSubset<T, WebhookEndpointCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many WebhookEndpoints and returns the data saved in the database.
     * @param {WebhookEndpointCreateManyAndReturnArgs} args - Arguments to create many WebhookEndpoints.
     * @example
     * // Create many WebhookEndpoints
     * const webhookEndpoint = await prisma.webhookEndpoint.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many WebhookEndpoints and only return the `id`
     * const webhookEndpointWithIdOnly = await prisma.webhookEndpoint.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends WebhookEndpointCreateManyAndReturnArgs>(args?: SelectSubset<T, WebhookEndpointCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a WebhookEndpoint.
     * @param {WebhookEndpointDeleteArgs} args - Arguments to delete one WebhookEndpoint.
     * @example
     * // Delete one WebhookEndpoint
     * const WebhookEndpoint = await prisma.webhookEndpoint.delete({
     *   where: {
     *     // ... filter to delete one WebhookEndpoint
     *   }
     * })
     * 
     */
    delete<T extends WebhookEndpointDeleteArgs>(args: SelectSubset<T, WebhookEndpointDeleteArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one WebhookEndpoint.
     * @param {WebhookEndpointUpdateArgs} args - Arguments to update one WebhookEndpoint.
     * @example
     * // Update one WebhookEndpoint
     * const webhookEndpoint = await prisma.webhookEndpoint.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends WebhookEndpointUpdateArgs>(args: SelectSubset<T, WebhookEndpointUpdateArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more WebhookEndpoints.
     * @param {WebhookEndpointDeleteManyArgs} args - Arguments to filter WebhookEndpoints to delete.
     * @example
     * // Delete a few WebhookEndpoints
     * const { count } = await prisma.webhookEndpoint.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends WebhookEndpointDeleteManyArgs>(args?: SelectSubset<T, WebhookEndpointDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WebhookEndpoints.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many WebhookEndpoints
     * const webhookEndpoint = await prisma.webhookEndpoint.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends WebhookEndpointUpdateManyArgs>(args: SelectSubset<T, WebhookEndpointUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one WebhookEndpoint.
     * @param {WebhookEndpointUpsertArgs} args - Arguments to update or create a WebhookEndpoint.
     * @example
     * // Update or create a WebhookEndpoint
     * const webhookEndpoint = await prisma.webhookEndpoint.upsert({
     *   create: {
     *     // ... data to create a WebhookEndpoint
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the WebhookEndpoint we want to update
     *   }
     * })
     */
    upsert<T extends WebhookEndpointUpsertArgs>(args: SelectSubset<T, WebhookEndpointUpsertArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of WebhookEndpoints.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointCountArgs} args - Arguments to filter WebhookEndpoints to count.
     * @example
     * // Count the number of WebhookEndpoints
     * const count = await prisma.webhookEndpoint.count({
     *   where: {
     *     // ... the filter for the WebhookEndpoints we want to count
     *   }
     * })
    **/
    count<T extends WebhookEndpointCountArgs>(
      args?: Subset<T, WebhookEndpointCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], WebhookEndpointCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a WebhookEndpoint.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends WebhookEndpointAggregateArgs>(args: Subset<T, WebhookEndpointAggregateArgs>): Prisma.PrismaPromise<GetWebhookEndpointAggregateType<T>>

    /**
     * Group by WebhookEndpoint.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookEndpointGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends WebhookEndpointGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: WebhookEndpointGroupByArgs['orderBy'] }
        : { orderBy?: WebhookEndpointGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, WebhookEndpointGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetWebhookEndpointGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the WebhookEndpoint model
   */
  readonly fields: WebhookEndpointFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for WebhookEndpoint.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__WebhookEndpointClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    client<T extends VetxClientDefaultArgs<ExtArgs> = {}>(args?: Subset<T, VetxClientDefaultArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    deliveries<T extends WebhookEndpoint$deliveriesArgs<ExtArgs> = {}>(args?: Subset<T, WebhookEndpoint$deliveriesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the WebhookEndpoint model
   */ 
  interface WebhookEndpointFieldRefs {
    readonly id: FieldRef<"WebhookEndpoint", 'String'>
    readonly clientId: FieldRef<"WebhookEndpoint", 'String'>
    readonly url: FieldRef<"WebhookEndpoint", 'String'>
    readonly secret: FieldRef<"WebhookEndpoint", 'String'>
    readonly description: FieldRef<"WebhookEndpoint", 'String'>
    readonly events: FieldRef<"WebhookEndpoint", 'String[]'>
    readonly isActive: FieldRef<"WebhookEndpoint", 'Boolean'>
    readonly createdAt: FieldRef<"WebhookEndpoint", 'DateTime'>
    readonly updatedAt: FieldRef<"WebhookEndpoint", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * WebhookEndpoint findUnique
   */
  export type WebhookEndpointFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * Filter, which WebhookEndpoint to fetch.
     */
    where: WebhookEndpointWhereUniqueInput
  }

  /**
   * WebhookEndpoint findUniqueOrThrow
   */
  export type WebhookEndpointFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * Filter, which WebhookEndpoint to fetch.
     */
    where: WebhookEndpointWhereUniqueInput
  }

  /**
   * WebhookEndpoint findFirst
   */
  export type WebhookEndpointFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * Filter, which WebhookEndpoint to fetch.
     */
    where?: WebhookEndpointWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookEndpoints to fetch.
     */
    orderBy?: WebhookEndpointOrderByWithRelationInput | WebhookEndpointOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WebhookEndpoints.
     */
    cursor?: WebhookEndpointWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookEndpoints from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookEndpoints.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WebhookEndpoints.
     */
    distinct?: WebhookEndpointScalarFieldEnum | WebhookEndpointScalarFieldEnum[]
  }

  /**
   * WebhookEndpoint findFirstOrThrow
   */
  export type WebhookEndpointFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * Filter, which WebhookEndpoint to fetch.
     */
    where?: WebhookEndpointWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookEndpoints to fetch.
     */
    orderBy?: WebhookEndpointOrderByWithRelationInput | WebhookEndpointOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WebhookEndpoints.
     */
    cursor?: WebhookEndpointWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookEndpoints from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookEndpoints.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WebhookEndpoints.
     */
    distinct?: WebhookEndpointScalarFieldEnum | WebhookEndpointScalarFieldEnum[]
  }

  /**
   * WebhookEndpoint findMany
   */
  export type WebhookEndpointFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * Filter, which WebhookEndpoints to fetch.
     */
    where?: WebhookEndpointWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookEndpoints to fetch.
     */
    orderBy?: WebhookEndpointOrderByWithRelationInput | WebhookEndpointOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing WebhookEndpoints.
     */
    cursor?: WebhookEndpointWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookEndpoints from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookEndpoints.
     */
    skip?: number
    distinct?: WebhookEndpointScalarFieldEnum | WebhookEndpointScalarFieldEnum[]
  }

  /**
   * WebhookEndpoint create
   */
  export type WebhookEndpointCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * The data needed to create a WebhookEndpoint.
     */
    data: XOR<WebhookEndpointCreateInput, WebhookEndpointUncheckedCreateInput>
  }

  /**
   * WebhookEndpoint createMany
   */
  export type WebhookEndpointCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many WebhookEndpoints.
     */
    data: WebhookEndpointCreateManyInput | WebhookEndpointCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WebhookEndpoint createManyAndReturn
   */
  export type WebhookEndpointCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many WebhookEndpoints.
     */
    data: WebhookEndpointCreateManyInput | WebhookEndpointCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * WebhookEndpoint update
   */
  export type WebhookEndpointUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * The data needed to update a WebhookEndpoint.
     */
    data: XOR<WebhookEndpointUpdateInput, WebhookEndpointUncheckedUpdateInput>
    /**
     * Choose, which WebhookEndpoint to update.
     */
    where: WebhookEndpointWhereUniqueInput
  }

  /**
   * WebhookEndpoint updateMany
   */
  export type WebhookEndpointUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update WebhookEndpoints.
     */
    data: XOR<WebhookEndpointUpdateManyMutationInput, WebhookEndpointUncheckedUpdateManyInput>
    /**
     * Filter which WebhookEndpoints to update
     */
    where?: WebhookEndpointWhereInput
  }

  /**
   * WebhookEndpoint upsert
   */
  export type WebhookEndpointUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * The filter to search for the WebhookEndpoint to update in case it exists.
     */
    where: WebhookEndpointWhereUniqueInput
    /**
     * In case the WebhookEndpoint found by the `where` argument doesn't exist, create a new WebhookEndpoint with this data.
     */
    create: XOR<WebhookEndpointCreateInput, WebhookEndpointUncheckedCreateInput>
    /**
     * In case the WebhookEndpoint was found with the provided `where` argument, update it with this data.
     */
    update: XOR<WebhookEndpointUpdateInput, WebhookEndpointUncheckedUpdateInput>
  }

  /**
   * WebhookEndpoint delete
   */
  export type WebhookEndpointDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
    /**
     * Filter which WebhookEndpoint to delete.
     */
    where: WebhookEndpointWhereUniqueInput
  }

  /**
   * WebhookEndpoint deleteMany
   */
  export type WebhookEndpointDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WebhookEndpoints to delete
     */
    where?: WebhookEndpointWhereInput
  }

  /**
   * WebhookEndpoint.deliveries
   */
  export type WebhookEndpoint$deliveriesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    where?: WebhookDeliveryWhereInput
    orderBy?: WebhookDeliveryOrderByWithRelationInput | WebhookDeliveryOrderByWithRelationInput[]
    cursor?: WebhookDeliveryWhereUniqueInput
    take?: number
    skip?: number
    distinct?: WebhookDeliveryScalarFieldEnum | WebhookDeliveryScalarFieldEnum[]
  }

  /**
   * WebhookEndpoint without action
   */
  export type WebhookEndpointDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookEndpoint
     */
    select?: WebhookEndpointSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookEndpointInclude<ExtArgs> | null
  }


  /**
   * Model WebhookDelivery
   */

  export type AggregateWebhookDelivery = {
    _count: WebhookDeliveryCountAggregateOutputType | null
    _avg: WebhookDeliveryAvgAggregateOutputType | null
    _sum: WebhookDeliverySumAggregateOutputType | null
    _min: WebhookDeliveryMinAggregateOutputType | null
    _max: WebhookDeliveryMaxAggregateOutputType | null
  }

  export type WebhookDeliveryAvgAggregateOutputType = {
    attempts: number | null
    lastStatusCode: number | null
  }

  export type WebhookDeliverySumAggregateOutputType = {
    attempts: number | null
    lastStatusCode: number | null
  }

  export type WebhookDeliveryMinAggregateOutputType = {
    id: string | null
    endpointId: string | null
    eventId: string | null
    eventType: string | null
    status: $Enums.WebhookDeliveryStatus | null
    attempts: number | null
    nextAttemptAt: Date | null
    lastStatusCode: number | null
    lastError: string | null
    deliveredAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type WebhookDeliveryMaxAggregateOutputType = {
    id: string | null
    endpointId: string | null
    eventId: string | null
    eventType: string | null
    status: $Enums.WebhookDeliveryStatus | null
    attempts: number | null
    nextAttemptAt: Date | null
    lastStatusCode: number | null
    lastError: string | null
    deliveredAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type WebhookDeliveryCountAggregateOutputType = {
    id: number
    endpointId: number
    eventId: number
    eventType: number
    payload: number
    status: number
    attempts: number
    nextAttemptAt: number
    lastStatusCode: number
    lastError: number
    deliveredAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type WebhookDeliveryAvgAggregateInputType = {
    attempts?: true
    lastStatusCode?: true
  }

  export type WebhookDeliverySumAggregateInputType = {
    attempts?: true
    lastStatusCode?: true
  }

  export type WebhookDeliveryMinAggregateInputType = {
    id?: true
    endpointId?: true
    eventId?: true
    eventType?: true
    status?: true
    attempts?: true
    nextAttemptAt?: true
    lastStatusCode?: true
    lastError?: true
    deliveredAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type WebhookDeliveryMaxAggregateInputType = {
    id?: true
    endpointId?: true
    eventId?: true
    eventType?: true
    status?: true
    attempts?: true
    nextAttemptAt?: true
    lastStatusCode?: true
    lastError?: true
    deliveredAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type WebhookDeliveryCountAggregateInputType = {
    id?: true
    endpointId?: true
    eventId?: true
    eventType?: true
    payload?: true
    status?: true
    attempts?: true
    nextAttemptAt?: true
    lastStatusCode?: true
    lastError?: true
    deliveredAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type WebhookDeliveryAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WebhookDelivery to aggregate.
     */
    where?: WebhookDeliveryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookDeliveries to fetch.
     */
    orderBy?: WebhookDeliveryOrderByWithRelationInput | WebhookDeliveryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: WebhookDeliveryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookDeliveries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookDeliveries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned WebhookDeliveries
    **/
    _count?: true | WebhookDeliveryCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: WebhookDeliveryAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: WebhookDeliverySumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: WebhookDeliveryMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: WebhookDeliveryMaxAggregateInputType
  }

  export type GetWebhookDeliveryAggregateType<T extends WebhookDeliveryAggregateArgs> = {
        [P in keyof T & keyof AggregateWebhookDelivery]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateWebhookDelivery[P]>
      : GetScalarType<T[P], AggregateWebhookDelivery[P]>
  }




  export type WebhookDeliveryGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WebhookDeliveryWhereInput
    orderBy?: WebhookDeliveryOrderByWithAggregationInput | WebhookDeliveryOrderByWithAggregationInput[]
    by: WebhookDeliveryScalarFieldEnum[] | WebhookDeliveryScalarFieldEnum
    having?: WebhookDeliveryScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: WebhookDeliveryCountAggregateInputType | true
    _avg?: WebhookDeliveryAvgAggregateInputType
    _sum?: WebhookDeliverySumAggregateInputType
    _min?: WebhookDeliveryMinAggregateInputType
    _max?: WebhookDeliveryMaxAggregateInputType
  }

  export type WebhookDeliveryGroupByOutputType = {
    id: string
    endpointId: string
    eventId: string
    eventType: string
    payload: JsonValue
    status: $Enums.WebhookDeliveryStatus
    attempts: number
    nextAttemptAt: Date
    lastStatusCode: number | null
    lastError: string | null
    deliveredAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: WebhookDeliveryCountAggregateOutputType | null
    _avg: WebhookDeliveryAvgAggregateOutputType | null
    _sum: WebhookDeliverySumAggregateOutputType | null
    _min: WebhookDeliveryMinAggregateOutputType | null
    _max: WebhookDeliveryMaxAggregateOutputType | null
  }

  type GetWebhookDeliveryGroupByPayload<T extends WebhookDeliveryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<WebhookDeliveryGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof WebhookDeliveryGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], WebhookDeliveryGroupByOutputType[P]>
            : GetScalarType<T[P], WebhookDeliveryGroupByOutputType[P]>
        }
      >
    >


  export type WebhookDeliverySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    endpointId?: boolean
    eventId?: boolean
    eventType?: boolean
    payload?: boolean
    status?: boolean
    attempts?: boolean
    nextAttemptAt?: boolean
    lastStatusCode?: boolean
    lastError?: boolean
    deliveredAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    endpoint?: boolean | WebhookEndpointDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["webhookDelivery"]>

  export type WebhookDeliverySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    endpointId?: boolean
    eventId?: boolean
    eventType?: boolean
    payload?: boolean
    status?: boolean
    attempts?: boolean
    nextAttemptAt?: boolean
    lastStatusCode?: boolean
    lastError?: boolean
    deliveredAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    endpoint?: boolean | WebhookEndpointDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["webhookDelivery"]>

  export type WebhookDeliverySelectScalar = {
    id?: boolean
    endpointId?: boolean
    eventId?: boolean
    eventType?: boolean
    payload?: boolean
    status?: boolean
    attempts?: boolean
    nextAttemptAt?: boolean
    lastStatusCode?: boolean
    lastError?: boolean
    deliveredAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type WebhookDeliveryInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    endpoint?: boolean | WebhookEndpointDefaultArgs<ExtArgs>
  }
  export type WebhookDeliveryIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    endpoint?: boolean | WebhookEndpointDefaultArgs<ExtArgs>
  }

  export type $WebhookDeliveryPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "WebhookDelivery"
    objects: {
      endpoint: Prisma.$WebhookEndpointPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      endpointId: string
      eventId: string
      eventType: string
      payload: Prisma.JsonValue
      status: $Enums.WebhookDeliveryStatus
      attempts: number
      nextAttemptAt: Date
      lastStatusCode: number | null
      lastError: string | null
      deliveredAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["webhookDelivery"]>
    composites: {}
  }

  type WebhookDeliveryGetPayload<S extends boolean | null | undefined | WebhookDeliveryDefaultArgs> = $Result.GetResult<Prisma.$WebhookDeliveryPayload, S>

  type WebhookDeliveryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<WebhookDeliveryFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: WebhookDeliveryCountAggregateInputType | true
    }

  export interface WebhookDeliveryDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['WebhookDelivery'], meta: { name: 'WebhookDelivery' } }
    /**
     * Find zero or one WebhookDelivery that matches the filter.
     * @param {WebhookDeliveryFindUniqueArgs} args - Arguments to find a WebhookDelivery
     * @example
     * // Get one WebhookDelivery
     * const webhookDelivery = await prisma.webhookDelivery.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends WebhookDeliveryFindUniqueArgs>(args: SelectSubset<T, WebhookDeliveryFindUniqueArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one WebhookDelivery that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {WebhookDeliveryFindUniqueOrThrowArgs} args - Arguments to find a WebhookDelivery
     * @example
     * // Get one WebhookDelivery
     * const webhookDelivery = await prisma.webhookDelivery.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends WebhookDeliveryFindUniqueOrThrowArgs>(args: SelectSubset<T, WebhookDeliveryFindUniqueOrThrowArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first WebhookDelivery that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryFindFirstArgs} args - Arguments to find a WebhookDelivery
     * @example
     * // Get one WebhookDelivery
     * const webhookDelivery = await prisma.webhookDelivery.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends WebhookDeliveryFindFirstArgs>(args?: SelectSubset<T, WebhookDeliveryFindFirstArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first WebhookDelivery that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryFindFirstOrThrowArgs} args - Arguments to find a WebhookDelivery
     * @example
     * // Get one WebhookDelivery
     * const webhookDelivery = await prisma.webhookDelivery.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends WebhookDeliveryFindFirstOrThrowArgs>(args?: SelectSubset<T, WebhookDeliveryFindFirstOrThrowArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more WebhookDeliveries that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all WebhookDeliveries
     * const webhookDeliveries = await prisma.webhookDelivery.findMany()
     * 
     * // Get first 10 WebhookDeliveries
     * const webhookDeliveries = await prisma.webhookDelivery.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const webhookDeliveryWithIdOnly = await prisma.webhookDelivery.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends WebhookDeliveryFindManyArgs>(args?: SelectSubset<T, WebhookDeliveryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a WebhookDelivery.
     * @param {WebhookDeliveryCreateArgs} args - Arguments to create a WebhookDelivery.
     * @example
     * // Create one WebhookDelivery
     * const WebhookDelivery = await prisma.webhookDelivery.create({
     *   data: {
     *     // ... data to create a WebhookDelivery
     *   }
     * })
     * 
     */
    create<T extends WebhookDeliveryCreateArgs>(args: SelectSubset<T, WebhookDeliveryCreateArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many WebhookDeliveries.
     * @param {WebhookDeliveryCreateManyArgs} args - Arguments to create many WebhookDeliveries.
     * @example
     * // Create many WebhookDeliveries
     * const webhookDelivery = await prisma.webhookDelivery.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends WebhookDeliveryCreateManyArgs>(args?: SelectSubset<T, WebhookDeliveryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many WebhookDeliveries and returns the data saved in the database.
     * @param {WebhookDeliveryCreateManyAndReturnArgs} args - Arguments to create many WebhookDeliveries.
     * @example
     * // Create many WebhookDeliveries
     * const webhookDelivery = await prisma.webhookDelivery.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many WebhookDeliveries and only return the `id`
     * const webhookDeliveryWithIdOnly = await prisma.webhookDelivery.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends WebhookDeliveryCreateManyAndReturnArgs>(args?: SelectSubset<T, WebhookDeliveryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a WebhookDelivery.
     * @param {WebhookDeliveryDeleteArgs} args - Arguments to delete one WebhookDelivery.
     * @example
     * // Delete one WebhookDelivery
     * const WebhookDelivery = await prisma.webhookDelivery.delete({
     *   where: {
     *     // ... filter to delete one WebhookDelivery
     *   }
     * })
     * 
     */
    delete<T extends WebhookDeliveryDeleteArgs>(args: SelectSubset<T, WebhookDeliveryDeleteArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one WebhookDelivery.
     * @param {WebhookDeliveryUpdateArgs} args - Arguments to update one WebhookDelivery.
     * @example
     * // Update one WebhookDelivery
     * const webhookDelivery = await prisma.webhookDelivery.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends WebhookDeliveryUpdateArgs>(args: SelectSubset<T, WebhookDeliveryUpdateArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more WebhookDeliveries.
     * @param {WebhookDeliveryDeleteManyArgs} args - Arguments to filter WebhookDeliveries to delete.
     * @example
     * // Delete a few WebhookDeliveries
     * const { count } = await prisma.webhookDelivery.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends WebhookDeliveryDeleteManyArgs>(args?: SelectSubset<T, WebhookDeliveryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WebhookDeliveries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many WebhookDeliveries
     * const webhookDelivery = await prisma.webhookDelivery.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends WebhookDeliveryUpdateManyArgs>(args: SelectSubset<T, WebhookDeliveryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one WebhookDelivery.
     * @param {WebhookDeliveryUpsertArgs} args - Arguments to update or create a WebhookDelivery.
     * @example
     * // Update or create a WebhookDelivery
     * const webhookDelivery = await prisma.webhookDelivery.upsert({
     *   create: {
     *     // ... data to create a WebhookDelivery
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the WebhookDelivery we want to update
     *   }
     * })
     */
    upsert<T extends WebhookDeliveryUpsertArgs>(args: SelectSubset<T, WebhookDeliveryUpsertArgs<ExtArgs>>): Prisma__WebhookDeliveryClient<$Result.GetResult<Prisma.$WebhookDeliveryPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of WebhookDeliveries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryCountArgs} args - Arguments to filter WebhookDeliveries to count.
     * @example
     * // Count the number of WebhookDeliveries
     * const count = await prisma.webhookDelivery.count({
     *   where: {
     *     // ... the filter for the WebhookDeliveries we want to count
     *   }
     * })
    **/
    count<T extends WebhookDeliveryCountArgs>(
      args?: Subset<T, WebhookDeliveryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], WebhookDeliveryCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a WebhookDelivery.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends WebhookDeliveryAggregateArgs>(args: Subset<T, WebhookDeliveryAggregateArgs>): Prisma.PrismaPromise<GetWebhookDeliveryAggregateType<T>>

    /**
     * Group by WebhookDelivery.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WebhookDeliveryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends WebhookDeliveryGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: WebhookDeliveryGroupByArgs['orderBy'] }
        : { orderBy?: WebhookDeliveryGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, WebhookDeliveryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetWebhookDeliveryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the WebhookDelivery model
   */
  readonly fields: WebhookDeliveryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for WebhookDelivery.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__WebhookDeliveryClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    endpoint<T extends WebhookEndpointDefaultArgs<ExtArgs> = {}>(args?: Subset<T, WebhookEndpointDefaultArgs<ExtArgs>>): Prisma__WebhookEndpointClient<$Result.GetResult<Prisma.$WebhookEndpointPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the WebhookDelivery model
   */ 
  interface WebhookDeliveryFieldRefs {
    readonly id: FieldRef<"WebhookDelivery", 'String'>
    readonly endpointId: FieldRef<"WebhookDelivery", 'String'>
    readonly eventId: FieldRef<"WebhookDelivery", 'String'>
    readonly eventType: FieldRef<"WebhookDelivery", 'String'>
    readonly payload: FieldRef<"WebhookDelivery", 'Json'>
    readonly status: FieldRef<"WebhookDelivery", 'WebhookDeliveryStatus'>
    readonly attempts: FieldRef<"WebhookDelivery", 'Int'>
    readonly nextAttemptAt: FieldRef<"WebhookDelivery", 'DateTime'>
    readonly lastStatusCode: FieldRef<"WebhookDelivery", 'Int'>
    readonly lastError: FieldRef<"WebhookDelivery", 'String'>
    readonly deliveredAt: FieldRef<"WebhookDelivery", 'DateTime'>
    readonly createdAt: FieldRef<"WebhookDelivery", 'DateTime'>
    readonly updatedAt: FieldRef<"WebhookDelivery", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * WebhookDelivery findUnique
   */
  export type WebhookDeliveryFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * Filter, which WebhookDelivery to fetch.
     */
    where: WebhookDeliveryWhereUniqueInput
  }

  /**
   * WebhookDelivery findUniqueOrThrow
   */
  export type WebhookDeliveryFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * Filter, which WebhookDelivery to fetch.
     */
    where: WebhookDeliveryWhereUniqueInput
  }

  /**
   * WebhookDelivery findFirst
   */
  export type WebhookDeliveryFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * Filter, which WebhookDelivery to fetch.
     */
    where?: WebhookDeliveryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookDeliveries to fetch.
     */
    orderBy?: WebhookDeliveryOrderByWithRelationInput | WebhookDeliveryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WebhookDeliveries.
     */
    cursor?: WebhookDeliveryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookDeliveries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookDeliveries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WebhookDeliveries.
     */
    distinct?: WebhookDeliveryScalarFieldEnum | WebhookDeliveryScalarFieldEnum[]
  }

  /**
   * WebhookDelivery findFirstOrThrow
   */
  export type WebhookDeliveryFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * Filter, which WebhookDelivery to fetch.
     */
    where?: WebhookDeliveryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookDeliveries to fetch.
     */
    orderBy?: WebhookDeliveryOrderByWithRelationInput | WebhookDeliveryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WebhookDeliveries.
     */
    cursor?: WebhookDeliveryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookDeliveries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookDeliveries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WebhookDeliveries.
     */
    distinct?: WebhookDeliveryScalarFieldEnum | WebhookDeliveryScalarFieldEnum[]
  }

  /**
   * WebhookDelivery findMany
   */
  export type WebhookDeliveryFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * Filter, which WebhookDeliveries to fetch.
     */
    where?: WebhookDeliveryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WebhookDeliveries to fetch.
     */
    orderBy?: WebhookDeliveryOrderByWithRelationInput | WebhookDeliveryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing WebhookDeliveries.
     */
    cursor?: WebhookDeliveryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WebhookDeliveries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WebhookDeliveries.
     */
    skip?: number
    distinct?: WebhookDeliveryScalarFieldEnum | WebhookDeliveryScalarFieldEnum[]
  }

  /**
   * WebhookDelivery create
   */
  export type WebhookDeliveryCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * The data needed to create a WebhookDelivery.
     */
    data: XOR<WebhookDeliveryCreateInput, WebhookDeliveryUncheckedCreateInput>
  }

  /**
   * WebhookDelivery createMany
   */
  export type WebhookDeliveryCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many WebhookDeliveries.
     */
    data: WebhookDeliveryCreateManyInput | WebhookDeliveryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WebhookDelivery createManyAndReturn
   */
  export type WebhookDeliveryCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many WebhookDeliveries.
     */
    data: WebhookDeliveryCreateManyInput | WebhookDeliveryCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * WebhookDelivery update
   */
  export type WebhookDeliveryUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * The data needed to update a WebhookDelivery.
     */
    data: XOR<WebhookDeliveryUpdateInput, WebhookDeliveryUncheckedUpdateInput>
    /**
     * Choose, which WebhookDelivery to update.
     */
    where: WebhookDeliveryWhereUniqueInput
  }

  /**
   * WebhookDelivery updateMany
   */
  export type WebhookDeliveryUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update WebhookDeliveries.
     */
    data: XOR<WebhookDeliveryUpdateManyMutationInput, WebhookDeliveryUncheckedUpdateManyInput>
    /**
     * Filter which WebhookDeliveries to update
     */
    where?: WebhookDeliveryWhereInput
  }

  /**
   * WebhookDelivery upsert
   */
  export type WebhookDeliveryUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * The filter to search for the WebhookDelivery to update in case it exists.
     */
    where: WebhookDeliveryWhereUniqueInput
    /**
     * In case the WebhookDelivery found by the `where` argument doesn't exist, create a new WebhookDelivery with this data.
     */
    create: XOR<WebhookDeliveryCreateInput, WebhookDeliveryUncheckedCreateInput>
    /**
     * In case the WebhookDelivery was found with the provided `where` argument, update it with this data.
     */
    update: XOR<WebhookDeliveryUpdateInput, WebhookDeliveryUncheckedUpdateInput>
  }

  /**
   * WebhookDelivery delete
   */
  export type WebhookDeliveryDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
    /**
     * Filter which WebhookDelivery to delete.
     */
    where: WebhookDeliveryWhereUniqueInput
  }

  /**
   * WebhookDelivery deleteMany
   */
  export type WebhookDeliveryDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WebhookDeliveries to delete
     */
    where?: WebhookDeliveryWhereInput
  }

  /**
   * WebhookDelivery without action
   */
  export type WebhookDeliveryDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WebhookDelivery
     */
    select?: WebhookDeliverySelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WebhookDeliveryInclude<ExtArgs> | null
  }


  /**
   * Model KycCase
   */

  export type AggregateKycCase = {
    _count: KycCaseCountAggregateOutputType | null
    _avg: KycCaseAvgAggregateOutputType | null
    _sum: KycCaseSumAggregateOutputType | null
    _min: KycCaseMinAggregateOutputType | null
    _max: KycCaseMaxAggregateOutputType | null
  }

  export type KycCaseAvgAggregateOutputType = {
    riskScore: number | null
  }

  export type KycCaseSumAggregateOutputType = {
    riskScore: number | null
  }

  export type KycCaseMinAggregateOutputType = {
    id: string | null
    clientId: string | null
    externalRef: string | null
    subjectType: $Enums.KycSubjectType | null
    kybEntityType: $Enums.KybEntityType | null
    tierId: string | null
    verificationType: $Enums.KycVerificationType | null
    provider: string | null
    status: $Enums.KycCaseStatus | null
    decisionStatus: $Enums.KycDecisionStatus | null
    providerEntityId: string | null
    providerWorkflowRuntimeId: string | null
    correlationId: string | null
    collectionFlowUrl: string | null
    riskScore: number | null
    lastWebhookAt: Date | null
    completedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type KycCaseMaxAggregateOutputType = {
    id: string | null
    clientId: string | null
    externalRef: string | null
    subjectType: $Enums.KycSubjectType | null
    kybEntityType: $Enums.KybEntityType | null
    tierId: string | null
    verificationType: $Enums.KycVerificationType | null
    provider: string | null
    status: $Enums.KycCaseStatus | null
    decisionStatus: $Enums.KycDecisionStatus | null
    providerEntityId: string | null
    providerWorkflowRuntimeId: string | null
    correlationId: string | null
    collectionFlowUrl: string | null
    riskScore: number | null
    lastWebhookAt: Date | null
    completedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type KycCaseCountAggregateOutputType = {
    id: number
    clientId: number
    externalRef: number
    subjectType: number
    kybEntityType: number
    tierId: number
    verificationType: number
    provider: number
    status: number
    decisionStatus: number
    subject: number
    providerEntityId: number
    providerWorkflowRuntimeId: number
    correlationId: number
    collectionFlowUrl: number
    riskScore: number
    riskLabels: number
    decisionPayload: number
    metadata: number
    lastWebhookAt: number
    completedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type KycCaseAvgAggregateInputType = {
    riskScore?: true
  }

  export type KycCaseSumAggregateInputType = {
    riskScore?: true
  }

  export type KycCaseMinAggregateInputType = {
    id?: true
    clientId?: true
    externalRef?: true
    subjectType?: true
    kybEntityType?: true
    tierId?: true
    verificationType?: true
    provider?: true
    status?: true
    decisionStatus?: true
    providerEntityId?: true
    providerWorkflowRuntimeId?: true
    correlationId?: true
    collectionFlowUrl?: true
    riskScore?: true
    lastWebhookAt?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type KycCaseMaxAggregateInputType = {
    id?: true
    clientId?: true
    externalRef?: true
    subjectType?: true
    kybEntityType?: true
    tierId?: true
    verificationType?: true
    provider?: true
    status?: true
    decisionStatus?: true
    providerEntityId?: true
    providerWorkflowRuntimeId?: true
    correlationId?: true
    collectionFlowUrl?: true
    riskScore?: true
    lastWebhookAt?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type KycCaseCountAggregateInputType = {
    id?: true
    clientId?: true
    externalRef?: true
    subjectType?: true
    kybEntityType?: true
    tierId?: true
    verificationType?: true
    provider?: true
    status?: true
    decisionStatus?: true
    subject?: true
    providerEntityId?: true
    providerWorkflowRuntimeId?: true
    correlationId?: true
    collectionFlowUrl?: true
    riskScore?: true
    riskLabels?: true
    decisionPayload?: true
    metadata?: true
    lastWebhookAt?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type KycCaseAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycCase to aggregate.
     */
    where?: KycCaseWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCases to fetch.
     */
    orderBy?: KycCaseOrderByWithRelationInput | KycCaseOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: KycCaseWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCases from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCases.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned KycCases
    **/
    _count?: true | KycCaseCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: KycCaseAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: KycCaseSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: KycCaseMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: KycCaseMaxAggregateInputType
  }

  export type GetKycCaseAggregateType<T extends KycCaseAggregateArgs> = {
        [P in keyof T & keyof AggregateKycCase]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateKycCase[P]>
      : GetScalarType<T[P], AggregateKycCase[P]>
  }




  export type KycCaseGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseWhereInput
    orderBy?: KycCaseOrderByWithAggregationInput | KycCaseOrderByWithAggregationInput[]
    by: KycCaseScalarFieldEnum[] | KycCaseScalarFieldEnum
    having?: KycCaseScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: KycCaseCountAggregateInputType | true
    _avg?: KycCaseAvgAggregateInputType
    _sum?: KycCaseSumAggregateInputType
    _min?: KycCaseMinAggregateInputType
    _max?: KycCaseMaxAggregateInputType
  }

  export type KycCaseGroupByOutputType = {
    id: string
    clientId: string
    externalRef: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType: $Enums.KybEntityType | null
    tierId: string | null
    verificationType: $Enums.KycVerificationType
    provider: string
    status: $Enums.KycCaseStatus
    decisionStatus: $Enums.KycDecisionStatus
    subject: JsonValue
    providerEntityId: string | null
    providerWorkflowRuntimeId: string | null
    correlationId: string | null
    collectionFlowUrl: string | null
    riskScore: number | null
    riskLabels: JsonValue | null
    decisionPayload: JsonValue | null
    metadata: JsonValue | null
    lastWebhookAt: Date | null
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: KycCaseCountAggregateOutputType | null
    _avg: KycCaseAvgAggregateOutputType | null
    _sum: KycCaseSumAggregateOutputType | null
    _min: KycCaseMinAggregateOutputType | null
    _max: KycCaseMaxAggregateOutputType | null
  }

  type GetKycCaseGroupByPayload<T extends KycCaseGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<KycCaseGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof KycCaseGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], KycCaseGroupByOutputType[P]>
            : GetScalarType<T[P], KycCaseGroupByOutputType[P]>
        }
      >
    >


  export type KycCaseSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    externalRef?: boolean
    subjectType?: boolean
    kybEntityType?: boolean
    tierId?: boolean
    verificationType?: boolean
    provider?: boolean
    status?: boolean
    decisionStatus?: boolean
    subject?: boolean
    providerEntityId?: boolean
    providerWorkflowRuntimeId?: boolean
    correlationId?: boolean
    collectionFlowUrl?: boolean
    riskScore?: boolean
    riskLabels?: boolean
    decisionPayload?: boolean
    metadata?: boolean
    lastWebhookAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    tier?: boolean | KycCase$tierArgs<ExtArgs>
    webhookEvents?: boolean | KycCase$webhookEventsArgs<ExtArgs>
    documents?: boolean | KycCase$documentsArgs<ExtArgs>
    decisions?: boolean | KycCase$decisionsArgs<ExtArgs>
    _count?: boolean | KycCaseCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycCase"]>

  export type KycCaseSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clientId?: boolean
    externalRef?: boolean
    subjectType?: boolean
    kybEntityType?: boolean
    tierId?: boolean
    verificationType?: boolean
    provider?: boolean
    status?: boolean
    decisionStatus?: boolean
    subject?: boolean
    providerEntityId?: boolean
    providerWorkflowRuntimeId?: boolean
    correlationId?: boolean
    collectionFlowUrl?: boolean
    riskScore?: boolean
    riskLabels?: boolean
    decisionPayload?: boolean
    metadata?: boolean
    lastWebhookAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    tier?: boolean | KycCase$tierArgs<ExtArgs>
  }, ExtArgs["result"]["kycCase"]>

  export type KycCaseSelectScalar = {
    id?: boolean
    clientId?: boolean
    externalRef?: boolean
    subjectType?: boolean
    kybEntityType?: boolean
    tierId?: boolean
    verificationType?: boolean
    provider?: boolean
    status?: boolean
    decisionStatus?: boolean
    subject?: boolean
    providerEntityId?: boolean
    providerWorkflowRuntimeId?: boolean
    correlationId?: boolean
    collectionFlowUrl?: boolean
    riskScore?: boolean
    riskLabels?: boolean
    decisionPayload?: boolean
    metadata?: boolean
    lastWebhookAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type KycCaseInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    tier?: boolean | KycCase$tierArgs<ExtArgs>
    webhookEvents?: boolean | KycCase$webhookEventsArgs<ExtArgs>
    documents?: boolean | KycCase$documentsArgs<ExtArgs>
    decisions?: boolean | KycCase$decisionsArgs<ExtArgs>
    _count?: boolean | KycCaseCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type KycCaseIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    client?: boolean | VetxClientDefaultArgs<ExtArgs>
    tier?: boolean | KycCase$tierArgs<ExtArgs>
  }

  export type $KycCasePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "KycCase"
    objects: {
      client: Prisma.$VetxClientPayload<ExtArgs>
      tier: Prisma.$VerificationTierPayload<ExtArgs> | null
      webhookEvents: Prisma.$KycWebhookEventPayload<ExtArgs>[]
      documents: Prisma.$KycCaseDocumentPayload<ExtArgs>[]
      decisions: Prisma.$KycCaseDecisionPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      clientId: string
      externalRef: string | null
      subjectType: $Enums.KycSubjectType
      kybEntityType: $Enums.KybEntityType | null
      tierId: string | null
      verificationType: $Enums.KycVerificationType
      provider: string
      status: $Enums.KycCaseStatus
      decisionStatus: $Enums.KycDecisionStatus
      subject: Prisma.JsonValue
      providerEntityId: string | null
      providerWorkflowRuntimeId: string | null
      correlationId: string | null
      collectionFlowUrl: string | null
      riskScore: number | null
      riskLabels: Prisma.JsonValue | null
      decisionPayload: Prisma.JsonValue | null
      metadata: Prisma.JsonValue | null
      lastWebhookAt: Date | null
      completedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["kycCase"]>
    composites: {}
  }

  type KycCaseGetPayload<S extends boolean | null | undefined | KycCaseDefaultArgs> = $Result.GetResult<Prisma.$KycCasePayload, S>

  type KycCaseCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<KycCaseFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: KycCaseCountAggregateInputType | true
    }

  export interface KycCaseDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['KycCase'], meta: { name: 'KycCase' } }
    /**
     * Find zero or one KycCase that matches the filter.
     * @param {KycCaseFindUniqueArgs} args - Arguments to find a KycCase
     * @example
     * // Get one KycCase
     * const kycCase = await prisma.kycCase.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends KycCaseFindUniqueArgs>(args: SelectSubset<T, KycCaseFindUniqueArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one KycCase that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {KycCaseFindUniqueOrThrowArgs} args - Arguments to find a KycCase
     * @example
     * // Get one KycCase
     * const kycCase = await prisma.kycCase.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends KycCaseFindUniqueOrThrowArgs>(args: SelectSubset<T, KycCaseFindUniqueOrThrowArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first KycCase that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseFindFirstArgs} args - Arguments to find a KycCase
     * @example
     * // Get one KycCase
     * const kycCase = await prisma.kycCase.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends KycCaseFindFirstArgs>(args?: SelectSubset<T, KycCaseFindFirstArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first KycCase that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseFindFirstOrThrowArgs} args - Arguments to find a KycCase
     * @example
     * // Get one KycCase
     * const kycCase = await prisma.kycCase.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends KycCaseFindFirstOrThrowArgs>(args?: SelectSubset<T, KycCaseFindFirstOrThrowArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more KycCases that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all KycCases
     * const kycCases = await prisma.kycCase.findMany()
     * 
     * // Get first 10 KycCases
     * const kycCases = await prisma.kycCase.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const kycCaseWithIdOnly = await prisma.kycCase.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends KycCaseFindManyArgs>(args?: SelectSubset<T, KycCaseFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findMany">>

    /**
     * Create a KycCase.
     * @param {KycCaseCreateArgs} args - Arguments to create a KycCase.
     * @example
     * // Create one KycCase
     * const KycCase = await prisma.kycCase.create({
     *   data: {
     *     // ... data to create a KycCase
     *   }
     * })
     * 
     */
    create<T extends KycCaseCreateArgs>(args: SelectSubset<T, KycCaseCreateArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many KycCases.
     * @param {KycCaseCreateManyArgs} args - Arguments to create many KycCases.
     * @example
     * // Create many KycCases
     * const kycCase = await prisma.kycCase.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends KycCaseCreateManyArgs>(args?: SelectSubset<T, KycCaseCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many KycCases and returns the data saved in the database.
     * @param {KycCaseCreateManyAndReturnArgs} args - Arguments to create many KycCases.
     * @example
     * // Create many KycCases
     * const kycCase = await prisma.kycCase.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many KycCases and only return the `id`
     * const kycCaseWithIdOnly = await prisma.kycCase.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends KycCaseCreateManyAndReturnArgs>(args?: SelectSubset<T, KycCaseCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a KycCase.
     * @param {KycCaseDeleteArgs} args - Arguments to delete one KycCase.
     * @example
     * // Delete one KycCase
     * const KycCase = await prisma.kycCase.delete({
     *   where: {
     *     // ... filter to delete one KycCase
     *   }
     * })
     * 
     */
    delete<T extends KycCaseDeleteArgs>(args: SelectSubset<T, KycCaseDeleteArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one KycCase.
     * @param {KycCaseUpdateArgs} args - Arguments to update one KycCase.
     * @example
     * // Update one KycCase
     * const kycCase = await prisma.kycCase.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends KycCaseUpdateArgs>(args: SelectSubset<T, KycCaseUpdateArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more KycCases.
     * @param {KycCaseDeleteManyArgs} args - Arguments to filter KycCases to delete.
     * @example
     * // Delete a few KycCases
     * const { count } = await prisma.kycCase.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends KycCaseDeleteManyArgs>(args?: SelectSubset<T, KycCaseDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more KycCases.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many KycCases
     * const kycCase = await prisma.kycCase.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends KycCaseUpdateManyArgs>(args: SelectSubset<T, KycCaseUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one KycCase.
     * @param {KycCaseUpsertArgs} args - Arguments to update or create a KycCase.
     * @example
     * // Update or create a KycCase
     * const kycCase = await prisma.kycCase.upsert({
     *   create: {
     *     // ... data to create a KycCase
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the KycCase we want to update
     *   }
     * })
     */
    upsert<T extends KycCaseUpsertArgs>(args: SelectSubset<T, KycCaseUpsertArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of KycCases.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseCountArgs} args - Arguments to filter KycCases to count.
     * @example
     * // Count the number of KycCases
     * const count = await prisma.kycCase.count({
     *   where: {
     *     // ... the filter for the KycCases we want to count
     *   }
     * })
    **/
    count<T extends KycCaseCountArgs>(
      args?: Subset<T, KycCaseCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], KycCaseCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a KycCase.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends KycCaseAggregateArgs>(args: Subset<T, KycCaseAggregateArgs>): Prisma.PrismaPromise<GetKycCaseAggregateType<T>>

    /**
     * Group by KycCase.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends KycCaseGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: KycCaseGroupByArgs['orderBy'] }
        : { orderBy?: KycCaseGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, KycCaseGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetKycCaseGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the KycCase model
   */
  readonly fields: KycCaseFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for KycCase.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__KycCaseClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    client<T extends VetxClientDefaultArgs<ExtArgs> = {}>(args?: Subset<T, VetxClientDefaultArgs<ExtArgs>>): Prisma__VetxClientClient<$Result.GetResult<Prisma.$VetxClientPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    tier<T extends KycCase$tierArgs<ExtArgs> = {}>(args?: Subset<T, KycCase$tierArgs<ExtArgs>>): Prisma__VerificationTierClient<$Result.GetResult<Prisma.$VerificationTierPayload<ExtArgs>, T, "findUniqueOrThrow"> | null, null, ExtArgs>
    webhookEvents<T extends KycCase$webhookEventsArgs<ExtArgs> = {}>(args?: Subset<T, KycCase$webhookEventsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "findMany"> | Null>
    documents<T extends KycCase$documentsArgs<ExtArgs> = {}>(args?: Subset<T, KycCase$documentsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "findMany"> | Null>
    decisions<T extends KycCase$decisionsArgs<ExtArgs> = {}>(args?: Subset<T, KycCase$decisionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the KycCase model
   */ 
  interface KycCaseFieldRefs {
    readonly id: FieldRef<"KycCase", 'String'>
    readonly clientId: FieldRef<"KycCase", 'String'>
    readonly externalRef: FieldRef<"KycCase", 'String'>
    readonly subjectType: FieldRef<"KycCase", 'KycSubjectType'>
    readonly kybEntityType: FieldRef<"KycCase", 'KybEntityType'>
    readonly tierId: FieldRef<"KycCase", 'String'>
    readonly verificationType: FieldRef<"KycCase", 'KycVerificationType'>
    readonly provider: FieldRef<"KycCase", 'String'>
    readonly status: FieldRef<"KycCase", 'KycCaseStatus'>
    readonly decisionStatus: FieldRef<"KycCase", 'KycDecisionStatus'>
    readonly subject: FieldRef<"KycCase", 'Json'>
    readonly providerEntityId: FieldRef<"KycCase", 'String'>
    readonly providerWorkflowRuntimeId: FieldRef<"KycCase", 'String'>
    readonly correlationId: FieldRef<"KycCase", 'String'>
    readonly collectionFlowUrl: FieldRef<"KycCase", 'String'>
    readonly riskScore: FieldRef<"KycCase", 'Float'>
    readonly riskLabels: FieldRef<"KycCase", 'Json'>
    readonly decisionPayload: FieldRef<"KycCase", 'Json'>
    readonly metadata: FieldRef<"KycCase", 'Json'>
    readonly lastWebhookAt: FieldRef<"KycCase", 'DateTime'>
    readonly completedAt: FieldRef<"KycCase", 'DateTime'>
    readonly createdAt: FieldRef<"KycCase", 'DateTime'>
    readonly updatedAt: FieldRef<"KycCase", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * KycCase findUnique
   */
  export type KycCaseFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * Filter, which KycCase to fetch.
     */
    where: KycCaseWhereUniqueInput
  }

  /**
   * KycCase findUniqueOrThrow
   */
  export type KycCaseFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * Filter, which KycCase to fetch.
     */
    where: KycCaseWhereUniqueInput
  }

  /**
   * KycCase findFirst
   */
  export type KycCaseFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * Filter, which KycCase to fetch.
     */
    where?: KycCaseWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCases to fetch.
     */
    orderBy?: KycCaseOrderByWithRelationInput | KycCaseOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycCases.
     */
    cursor?: KycCaseWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCases from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCases.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycCases.
     */
    distinct?: KycCaseScalarFieldEnum | KycCaseScalarFieldEnum[]
  }

  /**
   * KycCase findFirstOrThrow
   */
  export type KycCaseFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * Filter, which KycCase to fetch.
     */
    where?: KycCaseWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCases to fetch.
     */
    orderBy?: KycCaseOrderByWithRelationInput | KycCaseOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycCases.
     */
    cursor?: KycCaseWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCases from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCases.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycCases.
     */
    distinct?: KycCaseScalarFieldEnum | KycCaseScalarFieldEnum[]
  }

  /**
   * KycCase findMany
   */
  export type KycCaseFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * Filter, which KycCases to fetch.
     */
    where?: KycCaseWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCases to fetch.
     */
    orderBy?: KycCaseOrderByWithRelationInput | KycCaseOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing KycCases.
     */
    cursor?: KycCaseWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCases from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCases.
     */
    skip?: number
    distinct?: KycCaseScalarFieldEnum | KycCaseScalarFieldEnum[]
  }

  /**
   * KycCase create
   */
  export type KycCaseCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * The data needed to create a KycCase.
     */
    data: XOR<KycCaseCreateInput, KycCaseUncheckedCreateInput>
  }

  /**
   * KycCase createMany
   */
  export type KycCaseCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many KycCases.
     */
    data: KycCaseCreateManyInput | KycCaseCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * KycCase createManyAndReturn
   */
  export type KycCaseCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many KycCases.
     */
    data: KycCaseCreateManyInput | KycCaseCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * KycCase update
   */
  export type KycCaseUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * The data needed to update a KycCase.
     */
    data: XOR<KycCaseUpdateInput, KycCaseUncheckedUpdateInput>
    /**
     * Choose, which KycCase to update.
     */
    where: KycCaseWhereUniqueInput
  }

  /**
   * KycCase updateMany
   */
  export type KycCaseUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update KycCases.
     */
    data: XOR<KycCaseUpdateManyMutationInput, KycCaseUncheckedUpdateManyInput>
    /**
     * Filter which KycCases to update
     */
    where?: KycCaseWhereInput
  }

  /**
   * KycCase upsert
   */
  export type KycCaseUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * The filter to search for the KycCase to update in case it exists.
     */
    where: KycCaseWhereUniqueInput
    /**
     * In case the KycCase found by the `where` argument doesn't exist, create a new KycCase with this data.
     */
    create: XOR<KycCaseCreateInput, KycCaseUncheckedCreateInput>
    /**
     * In case the KycCase was found with the provided `where` argument, update it with this data.
     */
    update: XOR<KycCaseUpdateInput, KycCaseUncheckedUpdateInput>
  }

  /**
   * KycCase delete
   */
  export type KycCaseDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
    /**
     * Filter which KycCase to delete.
     */
    where: KycCaseWhereUniqueInput
  }

  /**
   * KycCase deleteMany
   */
  export type KycCaseDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycCases to delete
     */
    where?: KycCaseWhereInput
  }

  /**
   * KycCase.tier
   */
  export type KycCase$tierArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the VerificationTier
     */
    select?: VerificationTierSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: VerificationTierInclude<ExtArgs> | null
    where?: VerificationTierWhereInput
  }

  /**
   * KycCase.webhookEvents
   */
  export type KycCase$webhookEventsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    where?: KycWebhookEventWhereInput
    orderBy?: KycWebhookEventOrderByWithRelationInput | KycWebhookEventOrderByWithRelationInput[]
    cursor?: KycWebhookEventWhereUniqueInput
    take?: number
    skip?: number
    distinct?: KycWebhookEventScalarFieldEnum | KycWebhookEventScalarFieldEnum[]
  }

  /**
   * KycCase.documents
   */
  export type KycCase$documentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    where?: KycCaseDocumentWhereInput
    orderBy?: KycCaseDocumentOrderByWithRelationInput | KycCaseDocumentOrderByWithRelationInput[]
    cursor?: KycCaseDocumentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: KycCaseDocumentScalarFieldEnum | KycCaseDocumentScalarFieldEnum[]
  }

  /**
   * KycCase.decisions
   */
  export type KycCase$decisionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    where?: KycCaseDecisionWhereInput
    orderBy?: KycCaseDecisionOrderByWithRelationInput | KycCaseDecisionOrderByWithRelationInput[]
    cursor?: KycCaseDecisionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: KycCaseDecisionScalarFieldEnum | KycCaseDecisionScalarFieldEnum[]
  }

  /**
   * KycCase without action
   */
  export type KycCaseDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCase
     */
    select?: KycCaseSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseInclude<ExtArgs> | null
  }


  /**
   * Model KycWebhookEvent
   */

  export type AggregateKycWebhookEvent = {
    _count: KycWebhookEventCountAggregateOutputType | null
    _min: KycWebhookEventMinAggregateOutputType | null
    _max: KycWebhookEventMaxAggregateOutputType | null
  }

  export type KycWebhookEventMinAggregateOutputType = {
    id: string | null
    kycCaseId: string | null
    provider: string | null
    receivedAt: Date | null
  }

  export type KycWebhookEventMaxAggregateOutputType = {
    id: string | null
    kycCaseId: string | null
    provider: string | null
    receivedAt: Date | null
  }

  export type KycWebhookEventCountAggregateOutputType = {
    id: number
    kycCaseId: number
    provider: number
    payload: number
    receivedAt: number
    _all: number
  }


  export type KycWebhookEventMinAggregateInputType = {
    id?: true
    kycCaseId?: true
    provider?: true
    receivedAt?: true
  }

  export type KycWebhookEventMaxAggregateInputType = {
    id?: true
    kycCaseId?: true
    provider?: true
    receivedAt?: true
  }

  export type KycWebhookEventCountAggregateInputType = {
    id?: true
    kycCaseId?: true
    provider?: true
    payload?: true
    receivedAt?: true
    _all?: true
  }

  export type KycWebhookEventAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycWebhookEvent to aggregate.
     */
    where?: KycWebhookEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycWebhookEvents to fetch.
     */
    orderBy?: KycWebhookEventOrderByWithRelationInput | KycWebhookEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: KycWebhookEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycWebhookEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycWebhookEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned KycWebhookEvents
    **/
    _count?: true | KycWebhookEventCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: KycWebhookEventMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: KycWebhookEventMaxAggregateInputType
  }

  export type GetKycWebhookEventAggregateType<T extends KycWebhookEventAggregateArgs> = {
        [P in keyof T & keyof AggregateKycWebhookEvent]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateKycWebhookEvent[P]>
      : GetScalarType<T[P], AggregateKycWebhookEvent[P]>
  }




  export type KycWebhookEventGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycWebhookEventWhereInput
    orderBy?: KycWebhookEventOrderByWithAggregationInput | KycWebhookEventOrderByWithAggregationInput[]
    by: KycWebhookEventScalarFieldEnum[] | KycWebhookEventScalarFieldEnum
    having?: KycWebhookEventScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: KycWebhookEventCountAggregateInputType | true
    _min?: KycWebhookEventMinAggregateInputType
    _max?: KycWebhookEventMaxAggregateInputType
  }

  export type KycWebhookEventGroupByOutputType = {
    id: string
    kycCaseId: string
    provider: string
    payload: JsonValue
    receivedAt: Date
    _count: KycWebhookEventCountAggregateOutputType | null
    _min: KycWebhookEventMinAggregateOutputType | null
    _max: KycWebhookEventMaxAggregateOutputType | null
  }

  type GetKycWebhookEventGroupByPayload<T extends KycWebhookEventGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<KycWebhookEventGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof KycWebhookEventGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], KycWebhookEventGroupByOutputType[P]>
            : GetScalarType<T[P], KycWebhookEventGroupByOutputType[P]>
        }
      >
    >


  export type KycWebhookEventSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kycCaseId?: boolean
    provider?: boolean
    payload?: boolean
    receivedAt?: boolean
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycWebhookEvent"]>

  export type KycWebhookEventSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kycCaseId?: boolean
    provider?: boolean
    payload?: boolean
    receivedAt?: boolean
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycWebhookEvent"]>

  export type KycWebhookEventSelectScalar = {
    id?: boolean
    kycCaseId?: boolean
    provider?: boolean
    payload?: boolean
    receivedAt?: boolean
  }

  export type KycWebhookEventInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }
  export type KycWebhookEventIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }

  export type $KycWebhookEventPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "KycWebhookEvent"
    objects: {
      kycCase: Prisma.$KycCasePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      kycCaseId: string
      provider: string
      payload: Prisma.JsonValue
      receivedAt: Date
    }, ExtArgs["result"]["kycWebhookEvent"]>
    composites: {}
  }

  type KycWebhookEventGetPayload<S extends boolean | null | undefined | KycWebhookEventDefaultArgs> = $Result.GetResult<Prisma.$KycWebhookEventPayload, S>

  type KycWebhookEventCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<KycWebhookEventFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: KycWebhookEventCountAggregateInputType | true
    }

  export interface KycWebhookEventDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['KycWebhookEvent'], meta: { name: 'KycWebhookEvent' } }
    /**
     * Find zero or one KycWebhookEvent that matches the filter.
     * @param {KycWebhookEventFindUniqueArgs} args - Arguments to find a KycWebhookEvent
     * @example
     * // Get one KycWebhookEvent
     * const kycWebhookEvent = await prisma.kycWebhookEvent.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends KycWebhookEventFindUniqueArgs>(args: SelectSubset<T, KycWebhookEventFindUniqueArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one KycWebhookEvent that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {KycWebhookEventFindUniqueOrThrowArgs} args - Arguments to find a KycWebhookEvent
     * @example
     * // Get one KycWebhookEvent
     * const kycWebhookEvent = await prisma.kycWebhookEvent.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends KycWebhookEventFindUniqueOrThrowArgs>(args: SelectSubset<T, KycWebhookEventFindUniqueOrThrowArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first KycWebhookEvent that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventFindFirstArgs} args - Arguments to find a KycWebhookEvent
     * @example
     * // Get one KycWebhookEvent
     * const kycWebhookEvent = await prisma.kycWebhookEvent.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends KycWebhookEventFindFirstArgs>(args?: SelectSubset<T, KycWebhookEventFindFirstArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first KycWebhookEvent that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventFindFirstOrThrowArgs} args - Arguments to find a KycWebhookEvent
     * @example
     * // Get one KycWebhookEvent
     * const kycWebhookEvent = await prisma.kycWebhookEvent.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends KycWebhookEventFindFirstOrThrowArgs>(args?: SelectSubset<T, KycWebhookEventFindFirstOrThrowArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more KycWebhookEvents that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all KycWebhookEvents
     * const kycWebhookEvents = await prisma.kycWebhookEvent.findMany()
     * 
     * // Get first 10 KycWebhookEvents
     * const kycWebhookEvents = await prisma.kycWebhookEvent.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const kycWebhookEventWithIdOnly = await prisma.kycWebhookEvent.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends KycWebhookEventFindManyArgs>(args?: SelectSubset<T, KycWebhookEventFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a KycWebhookEvent.
     * @param {KycWebhookEventCreateArgs} args - Arguments to create a KycWebhookEvent.
     * @example
     * // Create one KycWebhookEvent
     * const KycWebhookEvent = await prisma.kycWebhookEvent.create({
     *   data: {
     *     // ... data to create a KycWebhookEvent
     *   }
     * })
     * 
     */
    create<T extends KycWebhookEventCreateArgs>(args: SelectSubset<T, KycWebhookEventCreateArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many KycWebhookEvents.
     * @param {KycWebhookEventCreateManyArgs} args - Arguments to create many KycWebhookEvents.
     * @example
     * // Create many KycWebhookEvents
     * const kycWebhookEvent = await prisma.kycWebhookEvent.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends KycWebhookEventCreateManyArgs>(args?: SelectSubset<T, KycWebhookEventCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many KycWebhookEvents and returns the data saved in the database.
     * @param {KycWebhookEventCreateManyAndReturnArgs} args - Arguments to create many KycWebhookEvents.
     * @example
     * // Create many KycWebhookEvents
     * const kycWebhookEvent = await prisma.kycWebhookEvent.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many KycWebhookEvents and only return the `id`
     * const kycWebhookEventWithIdOnly = await prisma.kycWebhookEvent.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends KycWebhookEventCreateManyAndReturnArgs>(args?: SelectSubset<T, KycWebhookEventCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a KycWebhookEvent.
     * @param {KycWebhookEventDeleteArgs} args - Arguments to delete one KycWebhookEvent.
     * @example
     * // Delete one KycWebhookEvent
     * const KycWebhookEvent = await prisma.kycWebhookEvent.delete({
     *   where: {
     *     // ... filter to delete one KycWebhookEvent
     *   }
     * })
     * 
     */
    delete<T extends KycWebhookEventDeleteArgs>(args: SelectSubset<T, KycWebhookEventDeleteArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one KycWebhookEvent.
     * @param {KycWebhookEventUpdateArgs} args - Arguments to update one KycWebhookEvent.
     * @example
     * // Update one KycWebhookEvent
     * const kycWebhookEvent = await prisma.kycWebhookEvent.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends KycWebhookEventUpdateArgs>(args: SelectSubset<T, KycWebhookEventUpdateArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more KycWebhookEvents.
     * @param {KycWebhookEventDeleteManyArgs} args - Arguments to filter KycWebhookEvents to delete.
     * @example
     * // Delete a few KycWebhookEvents
     * const { count } = await prisma.kycWebhookEvent.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends KycWebhookEventDeleteManyArgs>(args?: SelectSubset<T, KycWebhookEventDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more KycWebhookEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many KycWebhookEvents
     * const kycWebhookEvent = await prisma.kycWebhookEvent.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends KycWebhookEventUpdateManyArgs>(args: SelectSubset<T, KycWebhookEventUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one KycWebhookEvent.
     * @param {KycWebhookEventUpsertArgs} args - Arguments to update or create a KycWebhookEvent.
     * @example
     * // Update or create a KycWebhookEvent
     * const kycWebhookEvent = await prisma.kycWebhookEvent.upsert({
     *   create: {
     *     // ... data to create a KycWebhookEvent
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the KycWebhookEvent we want to update
     *   }
     * })
     */
    upsert<T extends KycWebhookEventUpsertArgs>(args: SelectSubset<T, KycWebhookEventUpsertArgs<ExtArgs>>): Prisma__KycWebhookEventClient<$Result.GetResult<Prisma.$KycWebhookEventPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of KycWebhookEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventCountArgs} args - Arguments to filter KycWebhookEvents to count.
     * @example
     * // Count the number of KycWebhookEvents
     * const count = await prisma.kycWebhookEvent.count({
     *   where: {
     *     // ... the filter for the KycWebhookEvents we want to count
     *   }
     * })
    **/
    count<T extends KycWebhookEventCountArgs>(
      args?: Subset<T, KycWebhookEventCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], KycWebhookEventCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a KycWebhookEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends KycWebhookEventAggregateArgs>(args: Subset<T, KycWebhookEventAggregateArgs>): Prisma.PrismaPromise<GetKycWebhookEventAggregateType<T>>

    /**
     * Group by KycWebhookEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycWebhookEventGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends KycWebhookEventGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: KycWebhookEventGroupByArgs['orderBy'] }
        : { orderBy?: KycWebhookEventGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, KycWebhookEventGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetKycWebhookEventGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the KycWebhookEvent model
   */
  readonly fields: KycWebhookEventFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for KycWebhookEvent.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__KycWebhookEventClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    kycCase<T extends KycCaseDefaultArgs<ExtArgs> = {}>(args?: Subset<T, KycCaseDefaultArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the KycWebhookEvent model
   */ 
  interface KycWebhookEventFieldRefs {
    readonly id: FieldRef<"KycWebhookEvent", 'String'>
    readonly kycCaseId: FieldRef<"KycWebhookEvent", 'String'>
    readonly provider: FieldRef<"KycWebhookEvent", 'String'>
    readonly payload: FieldRef<"KycWebhookEvent", 'Json'>
    readonly receivedAt: FieldRef<"KycWebhookEvent", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * KycWebhookEvent findUnique
   */
  export type KycWebhookEventFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * Filter, which KycWebhookEvent to fetch.
     */
    where: KycWebhookEventWhereUniqueInput
  }

  /**
   * KycWebhookEvent findUniqueOrThrow
   */
  export type KycWebhookEventFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * Filter, which KycWebhookEvent to fetch.
     */
    where: KycWebhookEventWhereUniqueInput
  }

  /**
   * KycWebhookEvent findFirst
   */
  export type KycWebhookEventFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * Filter, which KycWebhookEvent to fetch.
     */
    where?: KycWebhookEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycWebhookEvents to fetch.
     */
    orderBy?: KycWebhookEventOrderByWithRelationInput | KycWebhookEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycWebhookEvents.
     */
    cursor?: KycWebhookEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycWebhookEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycWebhookEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycWebhookEvents.
     */
    distinct?: KycWebhookEventScalarFieldEnum | KycWebhookEventScalarFieldEnum[]
  }

  /**
   * KycWebhookEvent findFirstOrThrow
   */
  export type KycWebhookEventFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * Filter, which KycWebhookEvent to fetch.
     */
    where?: KycWebhookEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycWebhookEvents to fetch.
     */
    orderBy?: KycWebhookEventOrderByWithRelationInput | KycWebhookEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycWebhookEvents.
     */
    cursor?: KycWebhookEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycWebhookEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycWebhookEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycWebhookEvents.
     */
    distinct?: KycWebhookEventScalarFieldEnum | KycWebhookEventScalarFieldEnum[]
  }

  /**
   * KycWebhookEvent findMany
   */
  export type KycWebhookEventFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * Filter, which KycWebhookEvents to fetch.
     */
    where?: KycWebhookEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycWebhookEvents to fetch.
     */
    orderBy?: KycWebhookEventOrderByWithRelationInput | KycWebhookEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing KycWebhookEvents.
     */
    cursor?: KycWebhookEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycWebhookEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycWebhookEvents.
     */
    skip?: number
    distinct?: KycWebhookEventScalarFieldEnum | KycWebhookEventScalarFieldEnum[]
  }

  /**
   * KycWebhookEvent create
   */
  export type KycWebhookEventCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * The data needed to create a KycWebhookEvent.
     */
    data: XOR<KycWebhookEventCreateInput, KycWebhookEventUncheckedCreateInput>
  }

  /**
   * KycWebhookEvent createMany
   */
  export type KycWebhookEventCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many KycWebhookEvents.
     */
    data: KycWebhookEventCreateManyInput | KycWebhookEventCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * KycWebhookEvent createManyAndReturn
   */
  export type KycWebhookEventCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many KycWebhookEvents.
     */
    data: KycWebhookEventCreateManyInput | KycWebhookEventCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * KycWebhookEvent update
   */
  export type KycWebhookEventUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * The data needed to update a KycWebhookEvent.
     */
    data: XOR<KycWebhookEventUpdateInput, KycWebhookEventUncheckedUpdateInput>
    /**
     * Choose, which KycWebhookEvent to update.
     */
    where: KycWebhookEventWhereUniqueInput
  }

  /**
   * KycWebhookEvent updateMany
   */
  export type KycWebhookEventUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update KycWebhookEvents.
     */
    data: XOR<KycWebhookEventUpdateManyMutationInput, KycWebhookEventUncheckedUpdateManyInput>
    /**
     * Filter which KycWebhookEvents to update
     */
    where?: KycWebhookEventWhereInput
  }

  /**
   * KycWebhookEvent upsert
   */
  export type KycWebhookEventUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * The filter to search for the KycWebhookEvent to update in case it exists.
     */
    where: KycWebhookEventWhereUniqueInput
    /**
     * In case the KycWebhookEvent found by the `where` argument doesn't exist, create a new KycWebhookEvent with this data.
     */
    create: XOR<KycWebhookEventCreateInput, KycWebhookEventUncheckedCreateInput>
    /**
     * In case the KycWebhookEvent was found with the provided `where` argument, update it with this data.
     */
    update: XOR<KycWebhookEventUpdateInput, KycWebhookEventUncheckedUpdateInput>
  }

  /**
   * KycWebhookEvent delete
   */
  export type KycWebhookEventDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
    /**
     * Filter which KycWebhookEvent to delete.
     */
    where: KycWebhookEventWhereUniqueInput
  }

  /**
   * KycWebhookEvent deleteMany
   */
  export type KycWebhookEventDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycWebhookEvents to delete
     */
    where?: KycWebhookEventWhereInput
  }

  /**
   * KycWebhookEvent without action
   */
  export type KycWebhookEventDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycWebhookEvent
     */
    select?: KycWebhookEventSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycWebhookEventInclude<ExtArgs> | null
  }


  /**
   * Model KycCaseDocument
   */

  export type AggregateKycCaseDocument = {
    _count: KycCaseDocumentCountAggregateOutputType | null
    _min: KycCaseDocumentMinAggregateOutputType | null
    _max: KycCaseDocumentMaxAggregateOutputType | null
  }

  export type KycCaseDocumentMinAggregateOutputType = {
    id: string | null
    kycCaseId: string | null
    documentType: $Enums.KycDocumentType | null
    level: $Enums.RequirementLevel | null
    label: string | null
    status: $Enums.DocumentStatus | null
    fileRef: string | null
    notes: string | null
    submittedAt: Date | null
    reviewedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type KycCaseDocumentMaxAggregateOutputType = {
    id: string | null
    kycCaseId: string | null
    documentType: $Enums.KycDocumentType | null
    level: $Enums.RequirementLevel | null
    label: string | null
    status: $Enums.DocumentStatus | null
    fileRef: string | null
    notes: string | null
    submittedAt: Date | null
    reviewedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type KycCaseDocumentCountAggregateOutputType = {
    id: number
    kycCaseId: number
    documentType: number
    level: number
    label: number
    status: number
    fileRef: number
    notes: number
    submittedAt: number
    reviewedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type KycCaseDocumentMinAggregateInputType = {
    id?: true
    kycCaseId?: true
    documentType?: true
    level?: true
    label?: true
    status?: true
    fileRef?: true
    notes?: true
    submittedAt?: true
    reviewedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type KycCaseDocumentMaxAggregateInputType = {
    id?: true
    kycCaseId?: true
    documentType?: true
    level?: true
    label?: true
    status?: true
    fileRef?: true
    notes?: true
    submittedAt?: true
    reviewedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type KycCaseDocumentCountAggregateInputType = {
    id?: true
    kycCaseId?: true
    documentType?: true
    level?: true
    label?: true
    status?: true
    fileRef?: true
    notes?: true
    submittedAt?: true
    reviewedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type KycCaseDocumentAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycCaseDocument to aggregate.
     */
    where?: KycCaseDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDocuments to fetch.
     */
    orderBy?: KycCaseDocumentOrderByWithRelationInput | KycCaseDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: KycCaseDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned KycCaseDocuments
    **/
    _count?: true | KycCaseDocumentCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: KycCaseDocumentMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: KycCaseDocumentMaxAggregateInputType
  }

  export type GetKycCaseDocumentAggregateType<T extends KycCaseDocumentAggregateArgs> = {
        [P in keyof T & keyof AggregateKycCaseDocument]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateKycCaseDocument[P]>
      : GetScalarType<T[P], AggregateKycCaseDocument[P]>
  }




  export type KycCaseDocumentGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseDocumentWhereInput
    orderBy?: KycCaseDocumentOrderByWithAggregationInput | KycCaseDocumentOrderByWithAggregationInput[]
    by: KycCaseDocumentScalarFieldEnum[] | KycCaseDocumentScalarFieldEnum
    having?: KycCaseDocumentScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: KycCaseDocumentCountAggregateInputType | true
    _min?: KycCaseDocumentMinAggregateInputType
    _max?: KycCaseDocumentMaxAggregateInputType
  }

  export type KycCaseDocumentGroupByOutputType = {
    id: string
    kycCaseId: string
    documentType: $Enums.KycDocumentType
    level: $Enums.RequirementLevel
    label: string | null
    status: $Enums.DocumentStatus
    fileRef: string | null
    notes: string | null
    submittedAt: Date | null
    reviewedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: KycCaseDocumentCountAggregateOutputType | null
    _min: KycCaseDocumentMinAggregateOutputType | null
    _max: KycCaseDocumentMaxAggregateOutputType | null
  }

  type GetKycCaseDocumentGroupByPayload<T extends KycCaseDocumentGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<KycCaseDocumentGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof KycCaseDocumentGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], KycCaseDocumentGroupByOutputType[P]>
            : GetScalarType<T[P], KycCaseDocumentGroupByOutputType[P]>
        }
      >
    >


  export type KycCaseDocumentSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kycCaseId?: boolean
    documentType?: boolean
    level?: boolean
    label?: boolean
    status?: boolean
    fileRef?: boolean
    notes?: boolean
    submittedAt?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycCaseDocument"]>

  export type KycCaseDocumentSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kycCaseId?: boolean
    documentType?: boolean
    level?: boolean
    label?: boolean
    status?: boolean
    fileRef?: boolean
    notes?: boolean
    submittedAt?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycCaseDocument"]>

  export type KycCaseDocumentSelectScalar = {
    id?: boolean
    kycCaseId?: boolean
    documentType?: boolean
    level?: boolean
    label?: boolean
    status?: boolean
    fileRef?: boolean
    notes?: boolean
    submittedAt?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type KycCaseDocumentInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }
  export type KycCaseDocumentIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }

  export type $KycCaseDocumentPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "KycCaseDocument"
    objects: {
      kycCase: Prisma.$KycCasePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      kycCaseId: string
      documentType: $Enums.KycDocumentType
      level: $Enums.RequirementLevel
      label: string | null
      status: $Enums.DocumentStatus
      fileRef: string | null
      notes: string | null
      submittedAt: Date | null
      reviewedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["kycCaseDocument"]>
    composites: {}
  }

  type KycCaseDocumentGetPayload<S extends boolean | null | undefined | KycCaseDocumentDefaultArgs> = $Result.GetResult<Prisma.$KycCaseDocumentPayload, S>

  type KycCaseDocumentCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<KycCaseDocumentFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: KycCaseDocumentCountAggregateInputType | true
    }

  export interface KycCaseDocumentDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['KycCaseDocument'], meta: { name: 'KycCaseDocument' } }
    /**
     * Find zero or one KycCaseDocument that matches the filter.
     * @param {KycCaseDocumentFindUniqueArgs} args - Arguments to find a KycCaseDocument
     * @example
     * // Get one KycCaseDocument
     * const kycCaseDocument = await prisma.kycCaseDocument.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends KycCaseDocumentFindUniqueArgs>(args: SelectSubset<T, KycCaseDocumentFindUniqueArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one KycCaseDocument that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {KycCaseDocumentFindUniqueOrThrowArgs} args - Arguments to find a KycCaseDocument
     * @example
     * // Get one KycCaseDocument
     * const kycCaseDocument = await prisma.kycCaseDocument.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends KycCaseDocumentFindUniqueOrThrowArgs>(args: SelectSubset<T, KycCaseDocumentFindUniqueOrThrowArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first KycCaseDocument that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentFindFirstArgs} args - Arguments to find a KycCaseDocument
     * @example
     * // Get one KycCaseDocument
     * const kycCaseDocument = await prisma.kycCaseDocument.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends KycCaseDocumentFindFirstArgs>(args?: SelectSubset<T, KycCaseDocumentFindFirstArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first KycCaseDocument that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentFindFirstOrThrowArgs} args - Arguments to find a KycCaseDocument
     * @example
     * // Get one KycCaseDocument
     * const kycCaseDocument = await prisma.kycCaseDocument.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends KycCaseDocumentFindFirstOrThrowArgs>(args?: SelectSubset<T, KycCaseDocumentFindFirstOrThrowArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more KycCaseDocuments that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all KycCaseDocuments
     * const kycCaseDocuments = await prisma.kycCaseDocument.findMany()
     * 
     * // Get first 10 KycCaseDocuments
     * const kycCaseDocuments = await prisma.kycCaseDocument.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const kycCaseDocumentWithIdOnly = await prisma.kycCaseDocument.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends KycCaseDocumentFindManyArgs>(args?: SelectSubset<T, KycCaseDocumentFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a KycCaseDocument.
     * @param {KycCaseDocumentCreateArgs} args - Arguments to create a KycCaseDocument.
     * @example
     * // Create one KycCaseDocument
     * const KycCaseDocument = await prisma.kycCaseDocument.create({
     *   data: {
     *     // ... data to create a KycCaseDocument
     *   }
     * })
     * 
     */
    create<T extends KycCaseDocumentCreateArgs>(args: SelectSubset<T, KycCaseDocumentCreateArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many KycCaseDocuments.
     * @param {KycCaseDocumentCreateManyArgs} args - Arguments to create many KycCaseDocuments.
     * @example
     * // Create many KycCaseDocuments
     * const kycCaseDocument = await prisma.kycCaseDocument.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends KycCaseDocumentCreateManyArgs>(args?: SelectSubset<T, KycCaseDocumentCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many KycCaseDocuments and returns the data saved in the database.
     * @param {KycCaseDocumentCreateManyAndReturnArgs} args - Arguments to create many KycCaseDocuments.
     * @example
     * // Create many KycCaseDocuments
     * const kycCaseDocument = await prisma.kycCaseDocument.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many KycCaseDocuments and only return the `id`
     * const kycCaseDocumentWithIdOnly = await prisma.kycCaseDocument.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends KycCaseDocumentCreateManyAndReturnArgs>(args?: SelectSubset<T, KycCaseDocumentCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a KycCaseDocument.
     * @param {KycCaseDocumentDeleteArgs} args - Arguments to delete one KycCaseDocument.
     * @example
     * // Delete one KycCaseDocument
     * const KycCaseDocument = await prisma.kycCaseDocument.delete({
     *   where: {
     *     // ... filter to delete one KycCaseDocument
     *   }
     * })
     * 
     */
    delete<T extends KycCaseDocumentDeleteArgs>(args: SelectSubset<T, KycCaseDocumentDeleteArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one KycCaseDocument.
     * @param {KycCaseDocumentUpdateArgs} args - Arguments to update one KycCaseDocument.
     * @example
     * // Update one KycCaseDocument
     * const kycCaseDocument = await prisma.kycCaseDocument.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends KycCaseDocumentUpdateArgs>(args: SelectSubset<T, KycCaseDocumentUpdateArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more KycCaseDocuments.
     * @param {KycCaseDocumentDeleteManyArgs} args - Arguments to filter KycCaseDocuments to delete.
     * @example
     * // Delete a few KycCaseDocuments
     * const { count } = await prisma.kycCaseDocument.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends KycCaseDocumentDeleteManyArgs>(args?: SelectSubset<T, KycCaseDocumentDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more KycCaseDocuments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many KycCaseDocuments
     * const kycCaseDocument = await prisma.kycCaseDocument.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends KycCaseDocumentUpdateManyArgs>(args: SelectSubset<T, KycCaseDocumentUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one KycCaseDocument.
     * @param {KycCaseDocumentUpsertArgs} args - Arguments to update or create a KycCaseDocument.
     * @example
     * // Update or create a KycCaseDocument
     * const kycCaseDocument = await prisma.kycCaseDocument.upsert({
     *   create: {
     *     // ... data to create a KycCaseDocument
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the KycCaseDocument we want to update
     *   }
     * })
     */
    upsert<T extends KycCaseDocumentUpsertArgs>(args: SelectSubset<T, KycCaseDocumentUpsertArgs<ExtArgs>>): Prisma__KycCaseDocumentClient<$Result.GetResult<Prisma.$KycCaseDocumentPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of KycCaseDocuments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentCountArgs} args - Arguments to filter KycCaseDocuments to count.
     * @example
     * // Count the number of KycCaseDocuments
     * const count = await prisma.kycCaseDocument.count({
     *   where: {
     *     // ... the filter for the KycCaseDocuments we want to count
     *   }
     * })
    **/
    count<T extends KycCaseDocumentCountArgs>(
      args?: Subset<T, KycCaseDocumentCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], KycCaseDocumentCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a KycCaseDocument.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends KycCaseDocumentAggregateArgs>(args: Subset<T, KycCaseDocumentAggregateArgs>): Prisma.PrismaPromise<GetKycCaseDocumentAggregateType<T>>

    /**
     * Group by KycCaseDocument.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDocumentGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends KycCaseDocumentGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: KycCaseDocumentGroupByArgs['orderBy'] }
        : { orderBy?: KycCaseDocumentGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, KycCaseDocumentGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetKycCaseDocumentGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the KycCaseDocument model
   */
  readonly fields: KycCaseDocumentFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for KycCaseDocument.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__KycCaseDocumentClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    kycCase<T extends KycCaseDefaultArgs<ExtArgs> = {}>(args?: Subset<T, KycCaseDefaultArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the KycCaseDocument model
   */ 
  interface KycCaseDocumentFieldRefs {
    readonly id: FieldRef<"KycCaseDocument", 'String'>
    readonly kycCaseId: FieldRef<"KycCaseDocument", 'String'>
    readonly documentType: FieldRef<"KycCaseDocument", 'KycDocumentType'>
    readonly level: FieldRef<"KycCaseDocument", 'RequirementLevel'>
    readonly label: FieldRef<"KycCaseDocument", 'String'>
    readonly status: FieldRef<"KycCaseDocument", 'DocumentStatus'>
    readonly fileRef: FieldRef<"KycCaseDocument", 'String'>
    readonly notes: FieldRef<"KycCaseDocument", 'String'>
    readonly submittedAt: FieldRef<"KycCaseDocument", 'DateTime'>
    readonly reviewedAt: FieldRef<"KycCaseDocument", 'DateTime'>
    readonly createdAt: FieldRef<"KycCaseDocument", 'DateTime'>
    readonly updatedAt: FieldRef<"KycCaseDocument", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * KycCaseDocument findUnique
   */
  export type KycCaseDocumentFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDocument to fetch.
     */
    where: KycCaseDocumentWhereUniqueInput
  }

  /**
   * KycCaseDocument findUniqueOrThrow
   */
  export type KycCaseDocumentFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDocument to fetch.
     */
    where: KycCaseDocumentWhereUniqueInput
  }

  /**
   * KycCaseDocument findFirst
   */
  export type KycCaseDocumentFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDocument to fetch.
     */
    where?: KycCaseDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDocuments to fetch.
     */
    orderBy?: KycCaseDocumentOrderByWithRelationInput | KycCaseDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycCaseDocuments.
     */
    cursor?: KycCaseDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycCaseDocuments.
     */
    distinct?: KycCaseDocumentScalarFieldEnum | KycCaseDocumentScalarFieldEnum[]
  }

  /**
   * KycCaseDocument findFirstOrThrow
   */
  export type KycCaseDocumentFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDocument to fetch.
     */
    where?: KycCaseDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDocuments to fetch.
     */
    orderBy?: KycCaseDocumentOrderByWithRelationInput | KycCaseDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycCaseDocuments.
     */
    cursor?: KycCaseDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycCaseDocuments.
     */
    distinct?: KycCaseDocumentScalarFieldEnum | KycCaseDocumentScalarFieldEnum[]
  }

  /**
   * KycCaseDocument findMany
   */
  export type KycCaseDocumentFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDocuments to fetch.
     */
    where?: KycCaseDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDocuments to fetch.
     */
    orderBy?: KycCaseDocumentOrderByWithRelationInput | KycCaseDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing KycCaseDocuments.
     */
    cursor?: KycCaseDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDocuments.
     */
    skip?: number
    distinct?: KycCaseDocumentScalarFieldEnum | KycCaseDocumentScalarFieldEnum[]
  }

  /**
   * KycCaseDocument create
   */
  export type KycCaseDocumentCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * The data needed to create a KycCaseDocument.
     */
    data: XOR<KycCaseDocumentCreateInput, KycCaseDocumentUncheckedCreateInput>
  }

  /**
   * KycCaseDocument createMany
   */
  export type KycCaseDocumentCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many KycCaseDocuments.
     */
    data: KycCaseDocumentCreateManyInput | KycCaseDocumentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * KycCaseDocument createManyAndReturn
   */
  export type KycCaseDocumentCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many KycCaseDocuments.
     */
    data: KycCaseDocumentCreateManyInput | KycCaseDocumentCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * KycCaseDocument update
   */
  export type KycCaseDocumentUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * The data needed to update a KycCaseDocument.
     */
    data: XOR<KycCaseDocumentUpdateInput, KycCaseDocumentUncheckedUpdateInput>
    /**
     * Choose, which KycCaseDocument to update.
     */
    where: KycCaseDocumentWhereUniqueInput
  }

  /**
   * KycCaseDocument updateMany
   */
  export type KycCaseDocumentUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update KycCaseDocuments.
     */
    data: XOR<KycCaseDocumentUpdateManyMutationInput, KycCaseDocumentUncheckedUpdateManyInput>
    /**
     * Filter which KycCaseDocuments to update
     */
    where?: KycCaseDocumentWhereInput
  }

  /**
   * KycCaseDocument upsert
   */
  export type KycCaseDocumentUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * The filter to search for the KycCaseDocument to update in case it exists.
     */
    where: KycCaseDocumentWhereUniqueInput
    /**
     * In case the KycCaseDocument found by the `where` argument doesn't exist, create a new KycCaseDocument with this data.
     */
    create: XOR<KycCaseDocumentCreateInput, KycCaseDocumentUncheckedCreateInput>
    /**
     * In case the KycCaseDocument was found with the provided `where` argument, update it with this data.
     */
    update: XOR<KycCaseDocumentUpdateInput, KycCaseDocumentUncheckedUpdateInput>
  }

  /**
   * KycCaseDocument delete
   */
  export type KycCaseDocumentDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
    /**
     * Filter which KycCaseDocument to delete.
     */
    where: KycCaseDocumentWhereUniqueInput
  }

  /**
   * KycCaseDocument deleteMany
   */
  export type KycCaseDocumentDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycCaseDocuments to delete
     */
    where?: KycCaseDocumentWhereInput
  }

  /**
   * KycCaseDocument without action
   */
  export type KycCaseDocumentDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDocument
     */
    select?: KycCaseDocumentSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDocumentInclude<ExtArgs> | null
  }


  /**
   * Model KycCaseDecision
   */

  export type AggregateKycCaseDecision = {
    _count: KycCaseDecisionCountAggregateOutputType | null
    _avg: KycCaseDecisionAvgAggregateOutputType | null
    _sum: KycCaseDecisionSumAggregateOutputType | null
    _min: KycCaseDecisionMinAggregateOutputType | null
    _max: KycCaseDecisionMaxAggregateOutputType | null
  }

  export type KycCaseDecisionAvgAggregateOutputType = {
    riskScore: number | null
  }

  export type KycCaseDecisionSumAggregateOutputType = {
    riskScore: number | null
  }

  export type KycCaseDecisionMinAggregateOutputType = {
    id: string | null
    kycCaseId: string | null
    decision: $Enums.KycDecisionStatus | null
    reason: string | null
    actorType: $Enums.DecisionActorType | null
    actorId: string | null
    tierId: string | null
    riskScore: number | null
    createdAt: Date | null
  }

  export type KycCaseDecisionMaxAggregateOutputType = {
    id: string | null
    kycCaseId: string | null
    decision: $Enums.KycDecisionStatus | null
    reason: string | null
    actorType: $Enums.DecisionActorType | null
    actorId: string | null
    tierId: string | null
    riskScore: number | null
    createdAt: Date | null
  }

  export type KycCaseDecisionCountAggregateOutputType = {
    id: number
    kycCaseId: number
    decision: number
    reason: number
    actorType: number
    actorId: number
    tierId: number
    riskScore: number
    outstanding: number
    createdAt: number
    _all: number
  }


  export type KycCaseDecisionAvgAggregateInputType = {
    riskScore?: true
  }

  export type KycCaseDecisionSumAggregateInputType = {
    riskScore?: true
  }

  export type KycCaseDecisionMinAggregateInputType = {
    id?: true
    kycCaseId?: true
    decision?: true
    reason?: true
    actorType?: true
    actorId?: true
    tierId?: true
    riskScore?: true
    createdAt?: true
  }

  export type KycCaseDecisionMaxAggregateInputType = {
    id?: true
    kycCaseId?: true
    decision?: true
    reason?: true
    actorType?: true
    actorId?: true
    tierId?: true
    riskScore?: true
    createdAt?: true
  }

  export type KycCaseDecisionCountAggregateInputType = {
    id?: true
    kycCaseId?: true
    decision?: true
    reason?: true
    actorType?: true
    actorId?: true
    tierId?: true
    riskScore?: true
    outstanding?: true
    createdAt?: true
    _all?: true
  }

  export type KycCaseDecisionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycCaseDecision to aggregate.
     */
    where?: KycCaseDecisionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDecisions to fetch.
     */
    orderBy?: KycCaseDecisionOrderByWithRelationInput | KycCaseDecisionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: KycCaseDecisionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDecisions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDecisions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned KycCaseDecisions
    **/
    _count?: true | KycCaseDecisionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: KycCaseDecisionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: KycCaseDecisionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: KycCaseDecisionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: KycCaseDecisionMaxAggregateInputType
  }

  export type GetKycCaseDecisionAggregateType<T extends KycCaseDecisionAggregateArgs> = {
        [P in keyof T & keyof AggregateKycCaseDecision]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateKycCaseDecision[P]>
      : GetScalarType<T[P], AggregateKycCaseDecision[P]>
  }




  export type KycCaseDecisionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: KycCaseDecisionWhereInput
    orderBy?: KycCaseDecisionOrderByWithAggregationInput | KycCaseDecisionOrderByWithAggregationInput[]
    by: KycCaseDecisionScalarFieldEnum[] | KycCaseDecisionScalarFieldEnum
    having?: KycCaseDecisionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: KycCaseDecisionCountAggregateInputType | true
    _avg?: KycCaseDecisionAvgAggregateInputType
    _sum?: KycCaseDecisionSumAggregateInputType
    _min?: KycCaseDecisionMinAggregateInputType
    _max?: KycCaseDecisionMaxAggregateInputType
  }

  export type KycCaseDecisionGroupByOutputType = {
    id: string
    kycCaseId: string
    decision: $Enums.KycDecisionStatus
    reason: string | null
    actorType: $Enums.DecisionActorType
    actorId: string | null
    tierId: string | null
    riskScore: number | null
    outstanding: JsonValue | null
    createdAt: Date
    _count: KycCaseDecisionCountAggregateOutputType | null
    _avg: KycCaseDecisionAvgAggregateOutputType | null
    _sum: KycCaseDecisionSumAggregateOutputType | null
    _min: KycCaseDecisionMinAggregateOutputType | null
    _max: KycCaseDecisionMaxAggregateOutputType | null
  }

  type GetKycCaseDecisionGroupByPayload<T extends KycCaseDecisionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<KycCaseDecisionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof KycCaseDecisionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], KycCaseDecisionGroupByOutputType[P]>
            : GetScalarType<T[P], KycCaseDecisionGroupByOutputType[P]>
        }
      >
    >


  export type KycCaseDecisionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kycCaseId?: boolean
    decision?: boolean
    reason?: boolean
    actorType?: boolean
    actorId?: boolean
    tierId?: boolean
    riskScore?: boolean
    outstanding?: boolean
    createdAt?: boolean
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycCaseDecision"]>

  export type KycCaseDecisionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kycCaseId?: boolean
    decision?: boolean
    reason?: boolean
    actorType?: boolean
    actorId?: boolean
    tierId?: boolean
    riskScore?: boolean
    outstanding?: boolean
    createdAt?: boolean
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["kycCaseDecision"]>

  export type KycCaseDecisionSelectScalar = {
    id?: boolean
    kycCaseId?: boolean
    decision?: boolean
    reason?: boolean
    actorType?: boolean
    actorId?: boolean
    tierId?: boolean
    riskScore?: boolean
    outstanding?: boolean
    createdAt?: boolean
  }

  export type KycCaseDecisionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }
  export type KycCaseDecisionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    kycCase?: boolean | KycCaseDefaultArgs<ExtArgs>
  }

  export type $KycCaseDecisionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "KycCaseDecision"
    objects: {
      kycCase: Prisma.$KycCasePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      kycCaseId: string
      decision: $Enums.KycDecisionStatus
      reason: string | null
      actorType: $Enums.DecisionActorType
      actorId: string | null
      tierId: string | null
      riskScore: number | null
      outstanding: Prisma.JsonValue | null
      createdAt: Date
    }, ExtArgs["result"]["kycCaseDecision"]>
    composites: {}
  }

  type KycCaseDecisionGetPayload<S extends boolean | null | undefined | KycCaseDecisionDefaultArgs> = $Result.GetResult<Prisma.$KycCaseDecisionPayload, S>

  type KycCaseDecisionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<KycCaseDecisionFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: KycCaseDecisionCountAggregateInputType | true
    }

  export interface KycCaseDecisionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['KycCaseDecision'], meta: { name: 'KycCaseDecision' } }
    /**
     * Find zero or one KycCaseDecision that matches the filter.
     * @param {KycCaseDecisionFindUniqueArgs} args - Arguments to find a KycCaseDecision
     * @example
     * // Get one KycCaseDecision
     * const kycCaseDecision = await prisma.kycCaseDecision.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends KycCaseDecisionFindUniqueArgs>(args: SelectSubset<T, KycCaseDecisionFindUniqueArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one KycCaseDecision that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {KycCaseDecisionFindUniqueOrThrowArgs} args - Arguments to find a KycCaseDecision
     * @example
     * // Get one KycCaseDecision
     * const kycCaseDecision = await prisma.kycCaseDecision.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends KycCaseDecisionFindUniqueOrThrowArgs>(args: SelectSubset<T, KycCaseDecisionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first KycCaseDecision that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionFindFirstArgs} args - Arguments to find a KycCaseDecision
     * @example
     * // Get one KycCaseDecision
     * const kycCaseDecision = await prisma.kycCaseDecision.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends KycCaseDecisionFindFirstArgs>(args?: SelectSubset<T, KycCaseDecisionFindFirstArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first KycCaseDecision that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionFindFirstOrThrowArgs} args - Arguments to find a KycCaseDecision
     * @example
     * // Get one KycCaseDecision
     * const kycCaseDecision = await prisma.kycCaseDecision.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends KycCaseDecisionFindFirstOrThrowArgs>(args?: SelectSubset<T, KycCaseDecisionFindFirstOrThrowArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more KycCaseDecisions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all KycCaseDecisions
     * const kycCaseDecisions = await prisma.kycCaseDecision.findMany()
     * 
     * // Get first 10 KycCaseDecisions
     * const kycCaseDecisions = await prisma.kycCaseDecision.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const kycCaseDecisionWithIdOnly = await prisma.kycCaseDecision.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends KycCaseDecisionFindManyArgs>(args?: SelectSubset<T, KycCaseDecisionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a KycCaseDecision.
     * @param {KycCaseDecisionCreateArgs} args - Arguments to create a KycCaseDecision.
     * @example
     * // Create one KycCaseDecision
     * const KycCaseDecision = await prisma.kycCaseDecision.create({
     *   data: {
     *     // ... data to create a KycCaseDecision
     *   }
     * })
     * 
     */
    create<T extends KycCaseDecisionCreateArgs>(args: SelectSubset<T, KycCaseDecisionCreateArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many KycCaseDecisions.
     * @param {KycCaseDecisionCreateManyArgs} args - Arguments to create many KycCaseDecisions.
     * @example
     * // Create many KycCaseDecisions
     * const kycCaseDecision = await prisma.kycCaseDecision.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends KycCaseDecisionCreateManyArgs>(args?: SelectSubset<T, KycCaseDecisionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many KycCaseDecisions and returns the data saved in the database.
     * @param {KycCaseDecisionCreateManyAndReturnArgs} args - Arguments to create many KycCaseDecisions.
     * @example
     * // Create many KycCaseDecisions
     * const kycCaseDecision = await prisma.kycCaseDecision.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many KycCaseDecisions and only return the `id`
     * const kycCaseDecisionWithIdOnly = await prisma.kycCaseDecision.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends KycCaseDecisionCreateManyAndReturnArgs>(args?: SelectSubset<T, KycCaseDecisionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a KycCaseDecision.
     * @param {KycCaseDecisionDeleteArgs} args - Arguments to delete one KycCaseDecision.
     * @example
     * // Delete one KycCaseDecision
     * const KycCaseDecision = await prisma.kycCaseDecision.delete({
     *   where: {
     *     // ... filter to delete one KycCaseDecision
     *   }
     * })
     * 
     */
    delete<T extends KycCaseDecisionDeleteArgs>(args: SelectSubset<T, KycCaseDecisionDeleteArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one KycCaseDecision.
     * @param {KycCaseDecisionUpdateArgs} args - Arguments to update one KycCaseDecision.
     * @example
     * // Update one KycCaseDecision
     * const kycCaseDecision = await prisma.kycCaseDecision.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends KycCaseDecisionUpdateArgs>(args: SelectSubset<T, KycCaseDecisionUpdateArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more KycCaseDecisions.
     * @param {KycCaseDecisionDeleteManyArgs} args - Arguments to filter KycCaseDecisions to delete.
     * @example
     * // Delete a few KycCaseDecisions
     * const { count } = await prisma.kycCaseDecision.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends KycCaseDecisionDeleteManyArgs>(args?: SelectSubset<T, KycCaseDecisionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more KycCaseDecisions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many KycCaseDecisions
     * const kycCaseDecision = await prisma.kycCaseDecision.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends KycCaseDecisionUpdateManyArgs>(args: SelectSubset<T, KycCaseDecisionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one KycCaseDecision.
     * @param {KycCaseDecisionUpsertArgs} args - Arguments to update or create a KycCaseDecision.
     * @example
     * // Update or create a KycCaseDecision
     * const kycCaseDecision = await prisma.kycCaseDecision.upsert({
     *   create: {
     *     // ... data to create a KycCaseDecision
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the KycCaseDecision we want to update
     *   }
     * })
     */
    upsert<T extends KycCaseDecisionUpsertArgs>(args: SelectSubset<T, KycCaseDecisionUpsertArgs<ExtArgs>>): Prisma__KycCaseDecisionClient<$Result.GetResult<Prisma.$KycCaseDecisionPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of KycCaseDecisions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionCountArgs} args - Arguments to filter KycCaseDecisions to count.
     * @example
     * // Count the number of KycCaseDecisions
     * const count = await prisma.kycCaseDecision.count({
     *   where: {
     *     // ... the filter for the KycCaseDecisions we want to count
     *   }
     * })
    **/
    count<T extends KycCaseDecisionCountArgs>(
      args?: Subset<T, KycCaseDecisionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], KycCaseDecisionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a KycCaseDecision.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends KycCaseDecisionAggregateArgs>(args: Subset<T, KycCaseDecisionAggregateArgs>): Prisma.PrismaPromise<GetKycCaseDecisionAggregateType<T>>

    /**
     * Group by KycCaseDecision.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {KycCaseDecisionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends KycCaseDecisionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: KycCaseDecisionGroupByArgs['orderBy'] }
        : { orderBy?: KycCaseDecisionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, KycCaseDecisionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetKycCaseDecisionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the KycCaseDecision model
   */
  readonly fields: KycCaseDecisionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for KycCaseDecision.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__KycCaseDecisionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    kycCase<T extends KycCaseDefaultArgs<ExtArgs> = {}>(args?: Subset<T, KycCaseDefaultArgs<ExtArgs>>): Prisma__KycCaseClient<$Result.GetResult<Prisma.$KycCasePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the KycCaseDecision model
   */ 
  interface KycCaseDecisionFieldRefs {
    readonly id: FieldRef<"KycCaseDecision", 'String'>
    readonly kycCaseId: FieldRef<"KycCaseDecision", 'String'>
    readonly decision: FieldRef<"KycCaseDecision", 'KycDecisionStatus'>
    readonly reason: FieldRef<"KycCaseDecision", 'String'>
    readonly actorType: FieldRef<"KycCaseDecision", 'DecisionActorType'>
    readonly actorId: FieldRef<"KycCaseDecision", 'String'>
    readonly tierId: FieldRef<"KycCaseDecision", 'String'>
    readonly riskScore: FieldRef<"KycCaseDecision", 'Float'>
    readonly outstanding: FieldRef<"KycCaseDecision", 'Json'>
    readonly createdAt: FieldRef<"KycCaseDecision", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * KycCaseDecision findUnique
   */
  export type KycCaseDecisionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDecision to fetch.
     */
    where: KycCaseDecisionWhereUniqueInput
  }

  /**
   * KycCaseDecision findUniqueOrThrow
   */
  export type KycCaseDecisionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDecision to fetch.
     */
    where: KycCaseDecisionWhereUniqueInput
  }

  /**
   * KycCaseDecision findFirst
   */
  export type KycCaseDecisionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDecision to fetch.
     */
    where?: KycCaseDecisionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDecisions to fetch.
     */
    orderBy?: KycCaseDecisionOrderByWithRelationInput | KycCaseDecisionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycCaseDecisions.
     */
    cursor?: KycCaseDecisionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDecisions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDecisions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycCaseDecisions.
     */
    distinct?: KycCaseDecisionScalarFieldEnum | KycCaseDecisionScalarFieldEnum[]
  }

  /**
   * KycCaseDecision findFirstOrThrow
   */
  export type KycCaseDecisionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDecision to fetch.
     */
    where?: KycCaseDecisionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDecisions to fetch.
     */
    orderBy?: KycCaseDecisionOrderByWithRelationInput | KycCaseDecisionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for KycCaseDecisions.
     */
    cursor?: KycCaseDecisionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDecisions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDecisions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of KycCaseDecisions.
     */
    distinct?: KycCaseDecisionScalarFieldEnum | KycCaseDecisionScalarFieldEnum[]
  }

  /**
   * KycCaseDecision findMany
   */
  export type KycCaseDecisionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * Filter, which KycCaseDecisions to fetch.
     */
    where?: KycCaseDecisionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of KycCaseDecisions to fetch.
     */
    orderBy?: KycCaseDecisionOrderByWithRelationInput | KycCaseDecisionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing KycCaseDecisions.
     */
    cursor?: KycCaseDecisionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` KycCaseDecisions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` KycCaseDecisions.
     */
    skip?: number
    distinct?: KycCaseDecisionScalarFieldEnum | KycCaseDecisionScalarFieldEnum[]
  }

  /**
   * KycCaseDecision create
   */
  export type KycCaseDecisionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * The data needed to create a KycCaseDecision.
     */
    data: XOR<KycCaseDecisionCreateInput, KycCaseDecisionUncheckedCreateInput>
  }

  /**
   * KycCaseDecision createMany
   */
  export type KycCaseDecisionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many KycCaseDecisions.
     */
    data: KycCaseDecisionCreateManyInput | KycCaseDecisionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * KycCaseDecision createManyAndReturn
   */
  export type KycCaseDecisionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many KycCaseDecisions.
     */
    data: KycCaseDecisionCreateManyInput | KycCaseDecisionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * KycCaseDecision update
   */
  export type KycCaseDecisionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * The data needed to update a KycCaseDecision.
     */
    data: XOR<KycCaseDecisionUpdateInput, KycCaseDecisionUncheckedUpdateInput>
    /**
     * Choose, which KycCaseDecision to update.
     */
    where: KycCaseDecisionWhereUniqueInput
  }

  /**
   * KycCaseDecision updateMany
   */
  export type KycCaseDecisionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update KycCaseDecisions.
     */
    data: XOR<KycCaseDecisionUpdateManyMutationInput, KycCaseDecisionUncheckedUpdateManyInput>
    /**
     * Filter which KycCaseDecisions to update
     */
    where?: KycCaseDecisionWhereInput
  }

  /**
   * KycCaseDecision upsert
   */
  export type KycCaseDecisionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * The filter to search for the KycCaseDecision to update in case it exists.
     */
    where: KycCaseDecisionWhereUniqueInput
    /**
     * In case the KycCaseDecision found by the `where` argument doesn't exist, create a new KycCaseDecision with this data.
     */
    create: XOR<KycCaseDecisionCreateInput, KycCaseDecisionUncheckedCreateInput>
    /**
     * In case the KycCaseDecision was found with the provided `where` argument, update it with this data.
     */
    update: XOR<KycCaseDecisionUpdateInput, KycCaseDecisionUncheckedUpdateInput>
  }

  /**
   * KycCaseDecision delete
   */
  export type KycCaseDecisionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
    /**
     * Filter which KycCaseDecision to delete.
     */
    where: KycCaseDecisionWhereUniqueInput
  }

  /**
   * KycCaseDecision deleteMany
   */
  export type KycCaseDecisionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which KycCaseDecisions to delete
     */
    where?: KycCaseDecisionWhereInput
  }

  /**
   * KycCaseDecision without action
   */
  export type KycCaseDecisionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the KycCaseDecision
     */
    select?: KycCaseDecisionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: KycCaseDecisionInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const VetxClientScalarFieldEnum: {
    id: 'id',
    name: 'name',
    type: 'type',
    keyHash: 'keyHash',
    keyPrefix: 'keyPrefix',
    isActive: 'isActive',
    lastUsedAt: 'lastUsedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type VetxClientScalarFieldEnum = (typeof VetxClientScalarFieldEnum)[keyof typeof VetxClientScalarFieldEnum]


  export const VetxSystemUserScalarFieldEnum: {
    id: 'id',
    email: 'email',
    name: 'name',
    passwordHash: 'passwordHash',
    isActive: 'isActive',
    isSuperAdmin: 'isSuperAdmin',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type VetxSystemUserScalarFieldEnum = (typeof VetxSystemUserScalarFieldEnum)[keyof typeof VetxSystemUserScalarFieldEnum]


  export const VetxUserScalarFieldEnum: {
    id: 'id',
    clientId: 'clientId',
    email: 'email',
    name: 'name',
    role: 'role',
    status: 'status',
    inviteTokenHash: 'inviteTokenHash',
    inviteExpiresAt: 'inviteExpiresAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type VetxUserScalarFieldEnum = (typeof VetxUserScalarFieldEnum)[keyof typeof VetxUserScalarFieldEnum]


  export const DocumentRequirementScalarFieldEnum: {
    id: 'id',
    clientId: 'clientId',
    entityType: 'entityType',
    documentType: 'documentType',
    label: 'label',
    description: 'description',
    level: 'level',
    createdAt: 'createdAt'
  };

  export type DocumentRequirementScalarFieldEnum = (typeof DocumentRequirementScalarFieldEnum)[keyof typeof DocumentRequirementScalarFieldEnum]


  export const VerificationTierScalarFieldEnum: {
    id: 'id',
    clientId: 'clientId',
    code: 'code',
    name: 'name',
    rank: 'rank',
    description: 'description',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type VerificationTierScalarFieldEnum = (typeof VerificationTierScalarFieldEnum)[keyof typeof VerificationTierScalarFieldEnum]


  export const DocumentRequirementTierLevelScalarFieldEnum: {
    id: 'id',
    requirementId: 'requirementId',
    tierId: 'tierId',
    level: 'level'
  };

  export type DocumentRequirementTierLevelScalarFieldEnum = (typeof DocumentRequirementTierLevelScalarFieldEnum)[keyof typeof DocumentRequirementTierLevelScalarFieldEnum]


  export const WebhookEndpointScalarFieldEnum: {
    id: 'id',
    clientId: 'clientId',
    url: 'url',
    secret: 'secret',
    description: 'description',
    events: 'events',
    isActive: 'isActive',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type WebhookEndpointScalarFieldEnum = (typeof WebhookEndpointScalarFieldEnum)[keyof typeof WebhookEndpointScalarFieldEnum]


  export const WebhookDeliveryScalarFieldEnum: {
    id: 'id',
    endpointId: 'endpointId',
    eventId: 'eventId',
    eventType: 'eventType',
    payload: 'payload',
    status: 'status',
    attempts: 'attempts',
    nextAttemptAt: 'nextAttemptAt',
    lastStatusCode: 'lastStatusCode',
    lastError: 'lastError',
    deliveredAt: 'deliveredAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type WebhookDeliveryScalarFieldEnum = (typeof WebhookDeliveryScalarFieldEnum)[keyof typeof WebhookDeliveryScalarFieldEnum]


  export const KycCaseScalarFieldEnum: {
    id: 'id',
    clientId: 'clientId',
    externalRef: 'externalRef',
    subjectType: 'subjectType',
    kybEntityType: 'kybEntityType',
    tierId: 'tierId',
    verificationType: 'verificationType',
    provider: 'provider',
    status: 'status',
    decisionStatus: 'decisionStatus',
    subject: 'subject',
    providerEntityId: 'providerEntityId',
    providerWorkflowRuntimeId: 'providerWorkflowRuntimeId',
    correlationId: 'correlationId',
    collectionFlowUrl: 'collectionFlowUrl',
    riskScore: 'riskScore',
    riskLabels: 'riskLabels',
    decisionPayload: 'decisionPayload',
    metadata: 'metadata',
    lastWebhookAt: 'lastWebhookAt',
    completedAt: 'completedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type KycCaseScalarFieldEnum = (typeof KycCaseScalarFieldEnum)[keyof typeof KycCaseScalarFieldEnum]


  export const KycWebhookEventScalarFieldEnum: {
    id: 'id',
    kycCaseId: 'kycCaseId',
    provider: 'provider',
    payload: 'payload',
    receivedAt: 'receivedAt'
  };

  export type KycWebhookEventScalarFieldEnum = (typeof KycWebhookEventScalarFieldEnum)[keyof typeof KycWebhookEventScalarFieldEnum]


  export const KycCaseDocumentScalarFieldEnum: {
    id: 'id',
    kycCaseId: 'kycCaseId',
    documentType: 'documentType',
    level: 'level',
    label: 'label',
    status: 'status',
    fileRef: 'fileRef',
    notes: 'notes',
    submittedAt: 'submittedAt',
    reviewedAt: 'reviewedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type KycCaseDocumentScalarFieldEnum = (typeof KycCaseDocumentScalarFieldEnum)[keyof typeof KycCaseDocumentScalarFieldEnum]


  export const KycCaseDecisionScalarFieldEnum: {
    id: 'id',
    kycCaseId: 'kycCaseId',
    decision: 'decision',
    reason: 'reason',
    actorType: 'actorType',
    actorId: 'actorId',
    tierId: 'tierId',
    riskScore: 'riskScore',
    outstanding: 'outstanding',
    createdAt: 'createdAt'
  };

  export type KycCaseDecisionScalarFieldEnum = (typeof KycCaseDecisionScalarFieldEnum)[keyof typeof KycCaseDecisionScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const JsonNullValueInput: {
    JsonNull: typeof JsonNull
  };

  export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput]


  export const NullableJsonNullValueInput: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull
  };

  export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  /**
   * Field references 
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'VetxClientType'
   */
  export type EnumVetxClientTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'VetxClientType'>
    


  /**
   * Reference to a field of type 'VetxClientType[]'
   */
  export type ListEnumVetxClientTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'VetxClientType[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'VetxUserRole'
   */
  export type EnumVetxUserRoleFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'VetxUserRole'>
    


  /**
   * Reference to a field of type 'VetxUserRole[]'
   */
  export type ListEnumVetxUserRoleFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'VetxUserRole[]'>
    


  /**
   * Reference to a field of type 'VetxUserStatus'
   */
  export type EnumVetxUserStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'VetxUserStatus'>
    


  /**
   * Reference to a field of type 'VetxUserStatus[]'
   */
  export type ListEnumVetxUserStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'VetxUserStatus[]'>
    


  /**
   * Reference to a field of type 'KybEntityType'
   */
  export type EnumKybEntityTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KybEntityType'>
    


  /**
   * Reference to a field of type 'KybEntityType[]'
   */
  export type ListEnumKybEntityTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KybEntityType[]'>
    


  /**
   * Reference to a field of type 'KycDocumentType'
   */
  export type EnumKycDocumentTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycDocumentType'>
    


  /**
   * Reference to a field of type 'KycDocumentType[]'
   */
  export type ListEnumKycDocumentTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycDocumentType[]'>
    


  /**
   * Reference to a field of type 'RequirementLevel'
   */
  export type EnumRequirementLevelFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RequirementLevel'>
    


  /**
   * Reference to a field of type 'RequirementLevel[]'
   */
  export type ListEnumRequirementLevelFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RequirementLevel[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'WebhookDeliveryStatus'
   */
  export type EnumWebhookDeliveryStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'WebhookDeliveryStatus'>
    


  /**
   * Reference to a field of type 'WebhookDeliveryStatus[]'
   */
  export type ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'WebhookDeliveryStatus[]'>
    


  /**
   * Reference to a field of type 'KycSubjectType'
   */
  export type EnumKycSubjectTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycSubjectType'>
    


  /**
   * Reference to a field of type 'KycSubjectType[]'
   */
  export type ListEnumKycSubjectTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycSubjectType[]'>
    


  /**
   * Reference to a field of type 'KycVerificationType'
   */
  export type EnumKycVerificationTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycVerificationType'>
    


  /**
   * Reference to a field of type 'KycVerificationType[]'
   */
  export type ListEnumKycVerificationTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycVerificationType[]'>
    


  /**
   * Reference to a field of type 'KycCaseStatus'
   */
  export type EnumKycCaseStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycCaseStatus'>
    


  /**
   * Reference to a field of type 'KycCaseStatus[]'
   */
  export type ListEnumKycCaseStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycCaseStatus[]'>
    


  /**
   * Reference to a field of type 'KycDecisionStatus'
   */
  export type EnumKycDecisionStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycDecisionStatus'>
    


  /**
   * Reference to a field of type 'KycDecisionStatus[]'
   */
  export type ListEnumKycDecisionStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'KycDecisionStatus[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'DocumentStatus'
   */
  export type EnumDocumentStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DocumentStatus'>
    


  /**
   * Reference to a field of type 'DocumentStatus[]'
   */
  export type ListEnumDocumentStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DocumentStatus[]'>
    


  /**
   * Reference to a field of type 'DecisionActorType'
   */
  export type EnumDecisionActorTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DecisionActorType'>
    


  /**
   * Reference to a field of type 'DecisionActorType[]'
   */
  export type ListEnumDecisionActorTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DecisionActorType[]'>
    
  /**
   * Deep Input Types
   */


  export type VetxClientWhereInput = {
    AND?: VetxClientWhereInput | VetxClientWhereInput[]
    OR?: VetxClientWhereInput[]
    NOT?: VetxClientWhereInput | VetxClientWhereInput[]
    id?: StringFilter<"VetxClient"> | string
    name?: StringFilter<"VetxClient"> | string
    type?: EnumVetxClientTypeFilter<"VetxClient"> | $Enums.VetxClientType
    keyHash?: StringFilter<"VetxClient"> | string
    keyPrefix?: StringFilter<"VetxClient"> | string
    isActive?: BoolFilter<"VetxClient"> | boolean
    lastUsedAt?: DateTimeNullableFilter<"VetxClient"> | Date | string | null
    createdAt?: DateTimeFilter<"VetxClient"> | Date | string
    updatedAt?: DateTimeFilter<"VetxClient"> | Date | string
    kycCases?: KycCaseListRelationFilter
    webhookEndpoints?: WebhookEndpointListRelationFilter
    documentRequirements?: DocumentRequirementListRelationFilter
    users?: VetxUserListRelationFilter
    verificationTiers?: VerificationTierListRelationFilter
  }

  export type VetxClientOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    type?: SortOrder
    keyHash?: SortOrder
    keyPrefix?: SortOrder
    isActive?: SortOrder
    lastUsedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    kycCases?: KycCaseOrderByRelationAggregateInput
    webhookEndpoints?: WebhookEndpointOrderByRelationAggregateInput
    documentRequirements?: DocumentRequirementOrderByRelationAggregateInput
    users?: VetxUserOrderByRelationAggregateInput
    verificationTiers?: VerificationTierOrderByRelationAggregateInput
  }

  export type VetxClientWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: VetxClientWhereInput | VetxClientWhereInput[]
    OR?: VetxClientWhereInput[]
    NOT?: VetxClientWhereInput | VetxClientWhereInput[]
    name?: StringFilter<"VetxClient"> | string
    type?: EnumVetxClientTypeFilter<"VetxClient"> | $Enums.VetxClientType
    keyHash?: StringFilter<"VetxClient"> | string
    keyPrefix?: StringFilter<"VetxClient"> | string
    isActive?: BoolFilter<"VetxClient"> | boolean
    lastUsedAt?: DateTimeNullableFilter<"VetxClient"> | Date | string | null
    createdAt?: DateTimeFilter<"VetxClient"> | Date | string
    updatedAt?: DateTimeFilter<"VetxClient"> | Date | string
    kycCases?: KycCaseListRelationFilter
    webhookEndpoints?: WebhookEndpointListRelationFilter
    documentRequirements?: DocumentRequirementListRelationFilter
    users?: VetxUserListRelationFilter
    verificationTiers?: VerificationTierListRelationFilter
  }, "id">

  export type VetxClientOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    type?: SortOrder
    keyHash?: SortOrder
    keyPrefix?: SortOrder
    isActive?: SortOrder
    lastUsedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: VetxClientCountOrderByAggregateInput
    _max?: VetxClientMaxOrderByAggregateInput
    _min?: VetxClientMinOrderByAggregateInput
  }

  export type VetxClientScalarWhereWithAggregatesInput = {
    AND?: VetxClientScalarWhereWithAggregatesInput | VetxClientScalarWhereWithAggregatesInput[]
    OR?: VetxClientScalarWhereWithAggregatesInput[]
    NOT?: VetxClientScalarWhereWithAggregatesInput | VetxClientScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"VetxClient"> | string
    name?: StringWithAggregatesFilter<"VetxClient"> | string
    type?: EnumVetxClientTypeWithAggregatesFilter<"VetxClient"> | $Enums.VetxClientType
    keyHash?: StringWithAggregatesFilter<"VetxClient"> | string
    keyPrefix?: StringWithAggregatesFilter<"VetxClient"> | string
    isActive?: BoolWithAggregatesFilter<"VetxClient"> | boolean
    lastUsedAt?: DateTimeNullableWithAggregatesFilter<"VetxClient"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"VetxClient"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"VetxClient"> | Date | string
  }

  export type VetxSystemUserWhereInput = {
    AND?: VetxSystemUserWhereInput | VetxSystemUserWhereInput[]
    OR?: VetxSystemUserWhereInput[]
    NOT?: VetxSystemUserWhereInput | VetxSystemUserWhereInput[]
    id?: StringFilter<"VetxSystemUser"> | string
    email?: StringFilter<"VetxSystemUser"> | string
    name?: StringFilter<"VetxSystemUser"> | string
    passwordHash?: StringFilter<"VetxSystemUser"> | string
    isActive?: BoolFilter<"VetxSystemUser"> | boolean
    isSuperAdmin?: BoolFilter<"VetxSystemUser"> | boolean
    createdAt?: DateTimeFilter<"VetxSystemUser"> | Date | string
    updatedAt?: DateTimeFilter<"VetxSystemUser"> | Date | string
  }

  export type VetxSystemUserOrderByWithRelationInput = {
    id?: SortOrder
    email?: SortOrder
    name?: SortOrder
    passwordHash?: SortOrder
    isActive?: SortOrder
    isSuperAdmin?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxSystemUserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    email?: string
    AND?: VetxSystemUserWhereInput | VetxSystemUserWhereInput[]
    OR?: VetxSystemUserWhereInput[]
    NOT?: VetxSystemUserWhereInput | VetxSystemUserWhereInput[]
    name?: StringFilter<"VetxSystemUser"> | string
    passwordHash?: StringFilter<"VetxSystemUser"> | string
    isActive?: BoolFilter<"VetxSystemUser"> | boolean
    isSuperAdmin?: BoolFilter<"VetxSystemUser"> | boolean
    createdAt?: DateTimeFilter<"VetxSystemUser"> | Date | string
    updatedAt?: DateTimeFilter<"VetxSystemUser"> | Date | string
  }, "id" | "email">

  export type VetxSystemUserOrderByWithAggregationInput = {
    id?: SortOrder
    email?: SortOrder
    name?: SortOrder
    passwordHash?: SortOrder
    isActive?: SortOrder
    isSuperAdmin?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: VetxSystemUserCountOrderByAggregateInput
    _max?: VetxSystemUserMaxOrderByAggregateInput
    _min?: VetxSystemUserMinOrderByAggregateInput
  }

  export type VetxSystemUserScalarWhereWithAggregatesInput = {
    AND?: VetxSystemUserScalarWhereWithAggregatesInput | VetxSystemUserScalarWhereWithAggregatesInput[]
    OR?: VetxSystemUserScalarWhereWithAggregatesInput[]
    NOT?: VetxSystemUserScalarWhereWithAggregatesInput | VetxSystemUserScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"VetxSystemUser"> | string
    email?: StringWithAggregatesFilter<"VetxSystemUser"> | string
    name?: StringWithAggregatesFilter<"VetxSystemUser"> | string
    passwordHash?: StringWithAggregatesFilter<"VetxSystemUser"> | string
    isActive?: BoolWithAggregatesFilter<"VetxSystemUser"> | boolean
    isSuperAdmin?: BoolWithAggregatesFilter<"VetxSystemUser"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"VetxSystemUser"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"VetxSystemUser"> | Date | string
  }

  export type VetxUserWhereInput = {
    AND?: VetxUserWhereInput | VetxUserWhereInput[]
    OR?: VetxUserWhereInput[]
    NOT?: VetxUserWhereInput | VetxUserWhereInput[]
    id?: StringFilter<"VetxUser"> | string
    clientId?: StringFilter<"VetxUser"> | string
    email?: StringFilter<"VetxUser"> | string
    name?: StringFilter<"VetxUser"> | string
    role?: EnumVetxUserRoleFilter<"VetxUser"> | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFilter<"VetxUser"> | $Enums.VetxUserStatus
    inviteTokenHash?: StringNullableFilter<"VetxUser"> | string | null
    inviteExpiresAt?: DateTimeNullableFilter<"VetxUser"> | Date | string | null
    createdAt?: DateTimeFilter<"VetxUser"> | Date | string
    updatedAt?: DateTimeFilter<"VetxUser"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
  }

  export type VetxUserOrderByWithRelationInput = {
    id?: SortOrder
    clientId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    inviteTokenHash?: SortOrderInput | SortOrder
    inviteExpiresAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    client?: VetxClientOrderByWithRelationInput
  }

  export type VetxUserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    email?: string
    AND?: VetxUserWhereInput | VetxUserWhereInput[]
    OR?: VetxUserWhereInput[]
    NOT?: VetxUserWhereInput | VetxUserWhereInput[]
    clientId?: StringFilter<"VetxUser"> | string
    name?: StringFilter<"VetxUser"> | string
    role?: EnumVetxUserRoleFilter<"VetxUser"> | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFilter<"VetxUser"> | $Enums.VetxUserStatus
    inviteTokenHash?: StringNullableFilter<"VetxUser"> | string | null
    inviteExpiresAt?: DateTimeNullableFilter<"VetxUser"> | Date | string | null
    createdAt?: DateTimeFilter<"VetxUser"> | Date | string
    updatedAt?: DateTimeFilter<"VetxUser"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
  }, "id" | "email">

  export type VetxUserOrderByWithAggregationInput = {
    id?: SortOrder
    clientId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    inviteTokenHash?: SortOrderInput | SortOrder
    inviteExpiresAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: VetxUserCountOrderByAggregateInput
    _max?: VetxUserMaxOrderByAggregateInput
    _min?: VetxUserMinOrderByAggregateInput
  }

  export type VetxUserScalarWhereWithAggregatesInput = {
    AND?: VetxUserScalarWhereWithAggregatesInput | VetxUserScalarWhereWithAggregatesInput[]
    OR?: VetxUserScalarWhereWithAggregatesInput[]
    NOT?: VetxUserScalarWhereWithAggregatesInput | VetxUserScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"VetxUser"> | string
    clientId?: StringWithAggregatesFilter<"VetxUser"> | string
    email?: StringWithAggregatesFilter<"VetxUser"> | string
    name?: StringWithAggregatesFilter<"VetxUser"> | string
    role?: EnumVetxUserRoleWithAggregatesFilter<"VetxUser"> | $Enums.VetxUserRole
    status?: EnumVetxUserStatusWithAggregatesFilter<"VetxUser"> | $Enums.VetxUserStatus
    inviteTokenHash?: StringNullableWithAggregatesFilter<"VetxUser"> | string | null
    inviteExpiresAt?: DateTimeNullableWithAggregatesFilter<"VetxUser"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"VetxUser"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"VetxUser"> | Date | string
  }

  export type DocumentRequirementWhereInput = {
    AND?: DocumentRequirementWhereInput | DocumentRequirementWhereInput[]
    OR?: DocumentRequirementWhereInput[]
    NOT?: DocumentRequirementWhereInput | DocumentRequirementWhereInput[]
    id?: StringFilter<"DocumentRequirement"> | string
    clientId?: StringFilter<"DocumentRequirement"> | string
    entityType?: EnumKybEntityTypeFilter<"DocumentRequirement"> | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFilter<"DocumentRequirement"> | $Enums.KycDocumentType
    label?: StringFilter<"DocumentRequirement"> | string
    description?: StringNullableFilter<"DocumentRequirement"> | string | null
    level?: EnumRequirementLevelFilter<"DocumentRequirement"> | $Enums.RequirementLevel
    createdAt?: DateTimeFilter<"DocumentRequirement"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    tierLevels?: DocumentRequirementTierLevelListRelationFilter
  }

  export type DocumentRequirementOrderByWithRelationInput = {
    id?: SortOrder
    clientId?: SortOrder
    entityType?: SortOrder
    documentType?: SortOrder
    label?: SortOrder
    description?: SortOrderInput | SortOrder
    level?: SortOrder
    createdAt?: SortOrder
    client?: VetxClientOrderByWithRelationInput
    tierLevels?: DocumentRequirementTierLevelOrderByRelationAggregateInput
  }

  export type DocumentRequirementWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    clientId_entityType_documentType?: DocumentRequirementClientIdEntityTypeDocumentTypeCompoundUniqueInput
    AND?: DocumentRequirementWhereInput | DocumentRequirementWhereInput[]
    OR?: DocumentRequirementWhereInput[]
    NOT?: DocumentRequirementWhereInput | DocumentRequirementWhereInput[]
    clientId?: StringFilter<"DocumentRequirement"> | string
    entityType?: EnumKybEntityTypeFilter<"DocumentRequirement"> | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFilter<"DocumentRequirement"> | $Enums.KycDocumentType
    label?: StringFilter<"DocumentRequirement"> | string
    description?: StringNullableFilter<"DocumentRequirement"> | string | null
    level?: EnumRequirementLevelFilter<"DocumentRequirement"> | $Enums.RequirementLevel
    createdAt?: DateTimeFilter<"DocumentRequirement"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    tierLevels?: DocumentRequirementTierLevelListRelationFilter
  }, "id" | "clientId_entityType_documentType">

  export type DocumentRequirementOrderByWithAggregationInput = {
    id?: SortOrder
    clientId?: SortOrder
    entityType?: SortOrder
    documentType?: SortOrder
    label?: SortOrder
    description?: SortOrderInput | SortOrder
    level?: SortOrder
    createdAt?: SortOrder
    _count?: DocumentRequirementCountOrderByAggregateInput
    _max?: DocumentRequirementMaxOrderByAggregateInput
    _min?: DocumentRequirementMinOrderByAggregateInput
  }

  export type DocumentRequirementScalarWhereWithAggregatesInput = {
    AND?: DocumentRequirementScalarWhereWithAggregatesInput | DocumentRequirementScalarWhereWithAggregatesInput[]
    OR?: DocumentRequirementScalarWhereWithAggregatesInput[]
    NOT?: DocumentRequirementScalarWhereWithAggregatesInput | DocumentRequirementScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"DocumentRequirement"> | string
    clientId?: StringWithAggregatesFilter<"DocumentRequirement"> | string
    entityType?: EnumKybEntityTypeWithAggregatesFilter<"DocumentRequirement"> | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeWithAggregatesFilter<"DocumentRequirement"> | $Enums.KycDocumentType
    label?: StringWithAggregatesFilter<"DocumentRequirement"> | string
    description?: StringNullableWithAggregatesFilter<"DocumentRequirement"> | string | null
    level?: EnumRequirementLevelWithAggregatesFilter<"DocumentRequirement"> | $Enums.RequirementLevel
    createdAt?: DateTimeWithAggregatesFilter<"DocumentRequirement"> | Date | string
  }

  export type VerificationTierWhereInput = {
    AND?: VerificationTierWhereInput | VerificationTierWhereInput[]
    OR?: VerificationTierWhereInput[]
    NOT?: VerificationTierWhereInput | VerificationTierWhereInput[]
    id?: StringFilter<"VerificationTier"> | string
    clientId?: StringFilter<"VerificationTier"> | string
    code?: StringFilter<"VerificationTier"> | string
    name?: StringFilter<"VerificationTier"> | string
    rank?: IntFilter<"VerificationTier"> | number
    description?: StringNullableFilter<"VerificationTier"> | string | null
    createdAt?: DateTimeFilter<"VerificationTier"> | Date | string
    updatedAt?: DateTimeFilter<"VerificationTier"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    requirementLevels?: DocumentRequirementTierLevelListRelationFilter
    kycCases?: KycCaseListRelationFilter
  }

  export type VerificationTierOrderByWithRelationInput = {
    id?: SortOrder
    clientId?: SortOrder
    code?: SortOrder
    name?: SortOrder
    rank?: SortOrder
    description?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    client?: VetxClientOrderByWithRelationInput
    requirementLevels?: DocumentRequirementTierLevelOrderByRelationAggregateInput
    kycCases?: KycCaseOrderByRelationAggregateInput
  }

  export type VerificationTierWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    clientId_code?: VerificationTierClientIdCodeCompoundUniqueInput
    clientId_rank?: VerificationTierClientIdRankCompoundUniqueInput
    AND?: VerificationTierWhereInput | VerificationTierWhereInput[]
    OR?: VerificationTierWhereInput[]
    NOT?: VerificationTierWhereInput | VerificationTierWhereInput[]
    clientId?: StringFilter<"VerificationTier"> | string
    code?: StringFilter<"VerificationTier"> | string
    name?: StringFilter<"VerificationTier"> | string
    rank?: IntFilter<"VerificationTier"> | number
    description?: StringNullableFilter<"VerificationTier"> | string | null
    createdAt?: DateTimeFilter<"VerificationTier"> | Date | string
    updatedAt?: DateTimeFilter<"VerificationTier"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    requirementLevels?: DocumentRequirementTierLevelListRelationFilter
    kycCases?: KycCaseListRelationFilter
  }, "id" | "clientId_code" | "clientId_rank">

  export type VerificationTierOrderByWithAggregationInput = {
    id?: SortOrder
    clientId?: SortOrder
    code?: SortOrder
    name?: SortOrder
    rank?: SortOrder
    description?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: VerificationTierCountOrderByAggregateInput
    _avg?: VerificationTierAvgOrderByAggregateInput
    _max?: VerificationTierMaxOrderByAggregateInput
    _min?: VerificationTierMinOrderByAggregateInput
    _sum?: VerificationTierSumOrderByAggregateInput
  }

  export type VerificationTierScalarWhereWithAggregatesInput = {
    AND?: VerificationTierScalarWhereWithAggregatesInput | VerificationTierScalarWhereWithAggregatesInput[]
    OR?: VerificationTierScalarWhereWithAggregatesInput[]
    NOT?: VerificationTierScalarWhereWithAggregatesInput | VerificationTierScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"VerificationTier"> | string
    clientId?: StringWithAggregatesFilter<"VerificationTier"> | string
    code?: StringWithAggregatesFilter<"VerificationTier"> | string
    name?: StringWithAggregatesFilter<"VerificationTier"> | string
    rank?: IntWithAggregatesFilter<"VerificationTier"> | number
    description?: StringNullableWithAggregatesFilter<"VerificationTier"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"VerificationTier"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"VerificationTier"> | Date | string
  }

  export type DocumentRequirementTierLevelWhereInput = {
    AND?: DocumentRequirementTierLevelWhereInput | DocumentRequirementTierLevelWhereInput[]
    OR?: DocumentRequirementTierLevelWhereInput[]
    NOT?: DocumentRequirementTierLevelWhereInput | DocumentRequirementTierLevelWhereInput[]
    id?: StringFilter<"DocumentRequirementTierLevel"> | string
    requirementId?: StringFilter<"DocumentRequirementTierLevel"> | string
    tierId?: StringFilter<"DocumentRequirementTierLevel"> | string
    level?: EnumRequirementLevelFilter<"DocumentRequirementTierLevel"> | $Enums.RequirementLevel
    requirement?: XOR<DocumentRequirementRelationFilter, DocumentRequirementWhereInput>
    tier?: XOR<VerificationTierRelationFilter, VerificationTierWhereInput>
  }

  export type DocumentRequirementTierLevelOrderByWithRelationInput = {
    id?: SortOrder
    requirementId?: SortOrder
    tierId?: SortOrder
    level?: SortOrder
    requirement?: DocumentRequirementOrderByWithRelationInput
    tier?: VerificationTierOrderByWithRelationInput
  }

  export type DocumentRequirementTierLevelWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    requirementId_tierId?: DocumentRequirementTierLevelRequirementIdTierIdCompoundUniqueInput
    AND?: DocumentRequirementTierLevelWhereInput | DocumentRequirementTierLevelWhereInput[]
    OR?: DocumentRequirementTierLevelWhereInput[]
    NOT?: DocumentRequirementTierLevelWhereInput | DocumentRequirementTierLevelWhereInput[]
    requirementId?: StringFilter<"DocumentRequirementTierLevel"> | string
    tierId?: StringFilter<"DocumentRequirementTierLevel"> | string
    level?: EnumRequirementLevelFilter<"DocumentRequirementTierLevel"> | $Enums.RequirementLevel
    requirement?: XOR<DocumentRequirementRelationFilter, DocumentRequirementWhereInput>
    tier?: XOR<VerificationTierRelationFilter, VerificationTierWhereInput>
  }, "id" | "requirementId_tierId">

  export type DocumentRequirementTierLevelOrderByWithAggregationInput = {
    id?: SortOrder
    requirementId?: SortOrder
    tierId?: SortOrder
    level?: SortOrder
    _count?: DocumentRequirementTierLevelCountOrderByAggregateInput
    _max?: DocumentRequirementTierLevelMaxOrderByAggregateInput
    _min?: DocumentRequirementTierLevelMinOrderByAggregateInput
  }

  export type DocumentRequirementTierLevelScalarWhereWithAggregatesInput = {
    AND?: DocumentRequirementTierLevelScalarWhereWithAggregatesInput | DocumentRequirementTierLevelScalarWhereWithAggregatesInput[]
    OR?: DocumentRequirementTierLevelScalarWhereWithAggregatesInput[]
    NOT?: DocumentRequirementTierLevelScalarWhereWithAggregatesInput | DocumentRequirementTierLevelScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"DocumentRequirementTierLevel"> | string
    requirementId?: StringWithAggregatesFilter<"DocumentRequirementTierLevel"> | string
    tierId?: StringWithAggregatesFilter<"DocumentRequirementTierLevel"> | string
    level?: EnumRequirementLevelWithAggregatesFilter<"DocumentRequirementTierLevel"> | $Enums.RequirementLevel
  }

  export type WebhookEndpointWhereInput = {
    AND?: WebhookEndpointWhereInput | WebhookEndpointWhereInput[]
    OR?: WebhookEndpointWhereInput[]
    NOT?: WebhookEndpointWhereInput | WebhookEndpointWhereInput[]
    id?: StringFilter<"WebhookEndpoint"> | string
    clientId?: StringFilter<"WebhookEndpoint"> | string
    url?: StringFilter<"WebhookEndpoint"> | string
    secret?: StringFilter<"WebhookEndpoint"> | string
    description?: StringNullableFilter<"WebhookEndpoint"> | string | null
    events?: StringNullableListFilter<"WebhookEndpoint">
    isActive?: BoolFilter<"WebhookEndpoint"> | boolean
    createdAt?: DateTimeFilter<"WebhookEndpoint"> | Date | string
    updatedAt?: DateTimeFilter<"WebhookEndpoint"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    deliveries?: WebhookDeliveryListRelationFilter
  }

  export type WebhookEndpointOrderByWithRelationInput = {
    id?: SortOrder
    clientId?: SortOrder
    url?: SortOrder
    secret?: SortOrder
    description?: SortOrderInput | SortOrder
    events?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    client?: VetxClientOrderByWithRelationInput
    deliveries?: WebhookDeliveryOrderByRelationAggregateInput
  }

  export type WebhookEndpointWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: WebhookEndpointWhereInput | WebhookEndpointWhereInput[]
    OR?: WebhookEndpointWhereInput[]
    NOT?: WebhookEndpointWhereInput | WebhookEndpointWhereInput[]
    clientId?: StringFilter<"WebhookEndpoint"> | string
    url?: StringFilter<"WebhookEndpoint"> | string
    secret?: StringFilter<"WebhookEndpoint"> | string
    description?: StringNullableFilter<"WebhookEndpoint"> | string | null
    events?: StringNullableListFilter<"WebhookEndpoint">
    isActive?: BoolFilter<"WebhookEndpoint"> | boolean
    createdAt?: DateTimeFilter<"WebhookEndpoint"> | Date | string
    updatedAt?: DateTimeFilter<"WebhookEndpoint"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    deliveries?: WebhookDeliveryListRelationFilter
  }, "id">

  export type WebhookEndpointOrderByWithAggregationInput = {
    id?: SortOrder
    clientId?: SortOrder
    url?: SortOrder
    secret?: SortOrder
    description?: SortOrderInput | SortOrder
    events?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: WebhookEndpointCountOrderByAggregateInput
    _max?: WebhookEndpointMaxOrderByAggregateInput
    _min?: WebhookEndpointMinOrderByAggregateInput
  }

  export type WebhookEndpointScalarWhereWithAggregatesInput = {
    AND?: WebhookEndpointScalarWhereWithAggregatesInput | WebhookEndpointScalarWhereWithAggregatesInput[]
    OR?: WebhookEndpointScalarWhereWithAggregatesInput[]
    NOT?: WebhookEndpointScalarWhereWithAggregatesInput | WebhookEndpointScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"WebhookEndpoint"> | string
    clientId?: StringWithAggregatesFilter<"WebhookEndpoint"> | string
    url?: StringWithAggregatesFilter<"WebhookEndpoint"> | string
    secret?: StringWithAggregatesFilter<"WebhookEndpoint"> | string
    description?: StringNullableWithAggregatesFilter<"WebhookEndpoint"> | string | null
    events?: StringNullableListFilter<"WebhookEndpoint">
    isActive?: BoolWithAggregatesFilter<"WebhookEndpoint"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"WebhookEndpoint"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"WebhookEndpoint"> | Date | string
  }

  export type WebhookDeliveryWhereInput = {
    AND?: WebhookDeliveryWhereInput | WebhookDeliveryWhereInput[]
    OR?: WebhookDeliveryWhereInput[]
    NOT?: WebhookDeliveryWhereInput | WebhookDeliveryWhereInput[]
    id?: StringFilter<"WebhookDelivery"> | string
    endpointId?: StringFilter<"WebhookDelivery"> | string
    eventId?: StringFilter<"WebhookDelivery"> | string
    eventType?: StringFilter<"WebhookDelivery"> | string
    payload?: JsonFilter<"WebhookDelivery">
    status?: EnumWebhookDeliveryStatusFilter<"WebhookDelivery"> | $Enums.WebhookDeliveryStatus
    attempts?: IntFilter<"WebhookDelivery"> | number
    nextAttemptAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    lastStatusCode?: IntNullableFilter<"WebhookDelivery"> | number | null
    lastError?: StringNullableFilter<"WebhookDelivery"> | string | null
    deliveredAt?: DateTimeNullableFilter<"WebhookDelivery"> | Date | string | null
    createdAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    updatedAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    endpoint?: XOR<WebhookEndpointRelationFilter, WebhookEndpointWhereInput>
  }

  export type WebhookDeliveryOrderByWithRelationInput = {
    id?: SortOrder
    endpointId?: SortOrder
    eventId?: SortOrder
    eventType?: SortOrder
    payload?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    nextAttemptAt?: SortOrder
    lastStatusCode?: SortOrderInput | SortOrder
    lastError?: SortOrderInput | SortOrder
    deliveredAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    endpoint?: WebhookEndpointOrderByWithRelationInput
  }

  export type WebhookDeliveryWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: WebhookDeliveryWhereInput | WebhookDeliveryWhereInput[]
    OR?: WebhookDeliveryWhereInput[]
    NOT?: WebhookDeliveryWhereInput | WebhookDeliveryWhereInput[]
    endpointId?: StringFilter<"WebhookDelivery"> | string
    eventId?: StringFilter<"WebhookDelivery"> | string
    eventType?: StringFilter<"WebhookDelivery"> | string
    payload?: JsonFilter<"WebhookDelivery">
    status?: EnumWebhookDeliveryStatusFilter<"WebhookDelivery"> | $Enums.WebhookDeliveryStatus
    attempts?: IntFilter<"WebhookDelivery"> | number
    nextAttemptAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    lastStatusCode?: IntNullableFilter<"WebhookDelivery"> | number | null
    lastError?: StringNullableFilter<"WebhookDelivery"> | string | null
    deliveredAt?: DateTimeNullableFilter<"WebhookDelivery"> | Date | string | null
    createdAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    updatedAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    endpoint?: XOR<WebhookEndpointRelationFilter, WebhookEndpointWhereInput>
  }, "id">

  export type WebhookDeliveryOrderByWithAggregationInput = {
    id?: SortOrder
    endpointId?: SortOrder
    eventId?: SortOrder
    eventType?: SortOrder
    payload?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    nextAttemptAt?: SortOrder
    lastStatusCode?: SortOrderInput | SortOrder
    lastError?: SortOrderInput | SortOrder
    deliveredAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: WebhookDeliveryCountOrderByAggregateInput
    _avg?: WebhookDeliveryAvgOrderByAggregateInput
    _max?: WebhookDeliveryMaxOrderByAggregateInput
    _min?: WebhookDeliveryMinOrderByAggregateInput
    _sum?: WebhookDeliverySumOrderByAggregateInput
  }

  export type WebhookDeliveryScalarWhereWithAggregatesInput = {
    AND?: WebhookDeliveryScalarWhereWithAggregatesInput | WebhookDeliveryScalarWhereWithAggregatesInput[]
    OR?: WebhookDeliveryScalarWhereWithAggregatesInput[]
    NOT?: WebhookDeliveryScalarWhereWithAggregatesInput | WebhookDeliveryScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"WebhookDelivery"> | string
    endpointId?: StringWithAggregatesFilter<"WebhookDelivery"> | string
    eventId?: StringWithAggregatesFilter<"WebhookDelivery"> | string
    eventType?: StringWithAggregatesFilter<"WebhookDelivery"> | string
    payload?: JsonWithAggregatesFilter<"WebhookDelivery">
    status?: EnumWebhookDeliveryStatusWithAggregatesFilter<"WebhookDelivery"> | $Enums.WebhookDeliveryStatus
    attempts?: IntWithAggregatesFilter<"WebhookDelivery"> | number
    nextAttemptAt?: DateTimeWithAggregatesFilter<"WebhookDelivery"> | Date | string
    lastStatusCode?: IntNullableWithAggregatesFilter<"WebhookDelivery"> | number | null
    lastError?: StringNullableWithAggregatesFilter<"WebhookDelivery"> | string | null
    deliveredAt?: DateTimeNullableWithAggregatesFilter<"WebhookDelivery"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"WebhookDelivery"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"WebhookDelivery"> | Date | string
  }

  export type KycCaseWhereInput = {
    AND?: KycCaseWhereInput | KycCaseWhereInput[]
    OR?: KycCaseWhereInput[]
    NOT?: KycCaseWhereInput | KycCaseWhereInput[]
    id?: StringFilter<"KycCase"> | string
    clientId?: StringFilter<"KycCase"> | string
    externalRef?: StringNullableFilter<"KycCase"> | string | null
    subjectType?: EnumKycSubjectTypeFilter<"KycCase"> | $Enums.KycSubjectType
    kybEntityType?: EnumKybEntityTypeNullableFilter<"KycCase"> | $Enums.KybEntityType | null
    tierId?: StringNullableFilter<"KycCase"> | string | null
    verificationType?: EnumKycVerificationTypeFilter<"KycCase"> | $Enums.KycVerificationType
    provider?: StringFilter<"KycCase"> | string
    status?: EnumKycCaseStatusFilter<"KycCase"> | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFilter<"KycCase"> | $Enums.KycDecisionStatus
    subject?: JsonFilter<"KycCase">
    providerEntityId?: StringNullableFilter<"KycCase"> | string | null
    providerWorkflowRuntimeId?: StringNullableFilter<"KycCase"> | string | null
    correlationId?: StringNullableFilter<"KycCase"> | string | null
    collectionFlowUrl?: StringNullableFilter<"KycCase"> | string | null
    riskScore?: FloatNullableFilter<"KycCase"> | number | null
    riskLabels?: JsonNullableFilter<"KycCase">
    decisionPayload?: JsonNullableFilter<"KycCase">
    metadata?: JsonNullableFilter<"KycCase">
    lastWebhookAt?: DateTimeNullableFilter<"KycCase"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"KycCase"> | Date | string | null
    createdAt?: DateTimeFilter<"KycCase"> | Date | string
    updatedAt?: DateTimeFilter<"KycCase"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    tier?: XOR<VerificationTierNullableRelationFilter, VerificationTierWhereInput> | null
    webhookEvents?: KycWebhookEventListRelationFilter
    documents?: KycCaseDocumentListRelationFilter
    decisions?: KycCaseDecisionListRelationFilter
  }

  export type KycCaseOrderByWithRelationInput = {
    id?: SortOrder
    clientId?: SortOrder
    externalRef?: SortOrderInput | SortOrder
    subjectType?: SortOrder
    kybEntityType?: SortOrderInput | SortOrder
    tierId?: SortOrderInput | SortOrder
    verificationType?: SortOrder
    provider?: SortOrder
    status?: SortOrder
    decisionStatus?: SortOrder
    subject?: SortOrder
    providerEntityId?: SortOrderInput | SortOrder
    providerWorkflowRuntimeId?: SortOrderInput | SortOrder
    correlationId?: SortOrderInput | SortOrder
    collectionFlowUrl?: SortOrderInput | SortOrder
    riskScore?: SortOrderInput | SortOrder
    riskLabels?: SortOrderInput | SortOrder
    decisionPayload?: SortOrderInput | SortOrder
    metadata?: SortOrderInput | SortOrder
    lastWebhookAt?: SortOrderInput | SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    client?: VetxClientOrderByWithRelationInput
    tier?: VerificationTierOrderByWithRelationInput
    webhookEvents?: KycWebhookEventOrderByRelationAggregateInput
    documents?: KycCaseDocumentOrderByRelationAggregateInput
    decisions?: KycCaseDecisionOrderByRelationAggregateInput
  }

  export type KycCaseWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    providerWorkflowRuntimeId?: string
    correlationId?: string
    AND?: KycCaseWhereInput | KycCaseWhereInput[]
    OR?: KycCaseWhereInput[]
    NOT?: KycCaseWhereInput | KycCaseWhereInput[]
    clientId?: StringFilter<"KycCase"> | string
    externalRef?: StringNullableFilter<"KycCase"> | string | null
    subjectType?: EnumKycSubjectTypeFilter<"KycCase"> | $Enums.KycSubjectType
    kybEntityType?: EnumKybEntityTypeNullableFilter<"KycCase"> | $Enums.KybEntityType | null
    tierId?: StringNullableFilter<"KycCase"> | string | null
    verificationType?: EnumKycVerificationTypeFilter<"KycCase"> | $Enums.KycVerificationType
    provider?: StringFilter<"KycCase"> | string
    status?: EnumKycCaseStatusFilter<"KycCase"> | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFilter<"KycCase"> | $Enums.KycDecisionStatus
    subject?: JsonFilter<"KycCase">
    providerEntityId?: StringNullableFilter<"KycCase"> | string | null
    collectionFlowUrl?: StringNullableFilter<"KycCase"> | string | null
    riskScore?: FloatNullableFilter<"KycCase"> | number | null
    riskLabels?: JsonNullableFilter<"KycCase">
    decisionPayload?: JsonNullableFilter<"KycCase">
    metadata?: JsonNullableFilter<"KycCase">
    lastWebhookAt?: DateTimeNullableFilter<"KycCase"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"KycCase"> | Date | string | null
    createdAt?: DateTimeFilter<"KycCase"> | Date | string
    updatedAt?: DateTimeFilter<"KycCase"> | Date | string
    client?: XOR<VetxClientRelationFilter, VetxClientWhereInput>
    tier?: XOR<VerificationTierNullableRelationFilter, VerificationTierWhereInput> | null
    webhookEvents?: KycWebhookEventListRelationFilter
    documents?: KycCaseDocumentListRelationFilter
    decisions?: KycCaseDecisionListRelationFilter
  }, "id" | "providerWorkflowRuntimeId" | "correlationId">

  export type KycCaseOrderByWithAggregationInput = {
    id?: SortOrder
    clientId?: SortOrder
    externalRef?: SortOrderInput | SortOrder
    subjectType?: SortOrder
    kybEntityType?: SortOrderInput | SortOrder
    tierId?: SortOrderInput | SortOrder
    verificationType?: SortOrder
    provider?: SortOrder
    status?: SortOrder
    decisionStatus?: SortOrder
    subject?: SortOrder
    providerEntityId?: SortOrderInput | SortOrder
    providerWorkflowRuntimeId?: SortOrderInput | SortOrder
    correlationId?: SortOrderInput | SortOrder
    collectionFlowUrl?: SortOrderInput | SortOrder
    riskScore?: SortOrderInput | SortOrder
    riskLabels?: SortOrderInput | SortOrder
    decisionPayload?: SortOrderInput | SortOrder
    metadata?: SortOrderInput | SortOrder
    lastWebhookAt?: SortOrderInput | SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: KycCaseCountOrderByAggregateInput
    _avg?: KycCaseAvgOrderByAggregateInput
    _max?: KycCaseMaxOrderByAggregateInput
    _min?: KycCaseMinOrderByAggregateInput
    _sum?: KycCaseSumOrderByAggregateInput
  }

  export type KycCaseScalarWhereWithAggregatesInput = {
    AND?: KycCaseScalarWhereWithAggregatesInput | KycCaseScalarWhereWithAggregatesInput[]
    OR?: KycCaseScalarWhereWithAggregatesInput[]
    NOT?: KycCaseScalarWhereWithAggregatesInput | KycCaseScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"KycCase"> | string
    clientId?: StringWithAggregatesFilter<"KycCase"> | string
    externalRef?: StringNullableWithAggregatesFilter<"KycCase"> | string | null
    subjectType?: EnumKycSubjectTypeWithAggregatesFilter<"KycCase"> | $Enums.KycSubjectType
    kybEntityType?: EnumKybEntityTypeNullableWithAggregatesFilter<"KycCase"> | $Enums.KybEntityType | null
    tierId?: StringNullableWithAggregatesFilter<"KycCase"> | string | null
    verificationType?: EnumKycVerificationTypeWithAggregatesFilter<"KycCase"> | $Enums.KycVerificationType
    provider?: StringWithAggregatesFilter<"KycCase"> | string
    status?: EnumKycCaseStatusWithAggregatesFilter<"KycCase"> | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusWithAggregatesFilter<"KycCase"> | $Enums.KycDecisionStatus
    subject?: JsonWithAggregatesFilter<"KycCase">
    providerEntityId?: StringNullableWithAggregatesFilter<"KycCase"> | string | null
    providerWorkflowRuntimeId?: StringNullableWithAggregatesFilter<"KycCase"> | string | null
    correlationId?: StringNullableWithAggregatesFilter<"KycCase"> | string | null
    collectionFlowUrl?: StringNullableWithAggregatesFilter<"KycCase"> | string | null
    riskScore?: FloatNullableWithAggregatesFilter<"KycCase"> | number | null
    riskLabels?: JsonNullableWithAggregatesFilter<"KycCase">
    decisionPayload?: JsonNullableWithAggregatesFilter<"KycCase">
    metadata?: JsonNullableWithAggregatesFilter<"KycCase">
    lastWebhookAt?: DateTimeNullableWithAggregatesFilter<"KycCase"> | Date | string | null
    completedAt?: DateTimeNullableWithAggregatesFilter<"KycCase"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"KycCase"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"KycCase"> | Date | string
  }

  export type KycWebhookEventWhereInput = {
    AND?: KycWebhookEventWhereInput | KycWebhookEventWhereInput[]
    OR?: KycWebhookEventWhereInput[]
    NOT?: KycWebhookEventWhereInput | KycWebhookEventWhereInput[]
    id?: StringFilter<"KycWebhookEvent"> | string
    kycCaseId?: StringFilter<"KycWebhookEvent"> | string
    provider?: StringFilter<"KycWebhookEvent"> | string
    payload?: JsonFilter<"KycWebhookEvent">
    receivedAt?: DateTimeFilter<"KycWebhookEvent"> | Date | string
    kycCase?: XOR<KycCaseRelationFilter, KycCaseWhereInput>
  }

  export type KycWebhookEventOrderByWithRelationInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    provider?: SortOrder
    payload?: SortOrder
    receivedAt?: SortOrder
    kycCase?: KycCaseOrderByWithRelationInput
  }

  export type KycWebhookEventWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: KycWebhookEventWhereInput | KycWebhookEventWhereInput[]
    OR?: KycWebhookEventWhereInput[]
    NOT?: KycWebhookEventWhereInput | KycWebhookEventWhereInput[]
    kycCaseId?: StringFilter<"KycWebhookEvent"> | string
    provider?: StringFilter<"KycWebhookEvent"> | string
    payload?: JsonFilter<"KycWebhookEvent">
    receivedAt?: DateTimeFilter<"KycWebhookEvent"> | Date | string
    kycCase?: XOR<KycCaseRelationFilter, KycCaseWhereInput>
  }, "id">

  export type KycWebhookEventOrderByWithAggregationInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    provider?: SortOrder
    payload?: SortOrder
    receivedAt?: SortOrder
    _count?: KycWebhookEventCountOrderByAggregateInput
    _max?: KycWebhookEventMaxOrderByAggregateInput
    _min?: KycWebhookEventMinOrderByAggregateInput
  }

  export type KycWebhookEventScalarWhereWithAggregatesInput = {
    AND?: KycWebhookEventScalarWhereWithAggregatesInput | KycWebhookEventScalarWhereWithAggregatesInput[]
    OR?: KycWebhookEventScalarWhereWithAggregatesInput[]
    NOT?: KycWebhookEventScalarWhereWithAggregatesInput | KycWebhookEventScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"KycWebhookEvent"> | string
    kycCaseId?: StringWithAggregatesFilter<"KycWebhookEvent"> | string
    provider?: StringWithAggregatesFilter<"KycWebhookEvent"> | string
    payload?: JsonWithAggregatesFilter<"KycWebhookEvent">
    receivedAt?: DateTimeWithAggregatesFilter<"KycWebhookEvent"> | Date | string
  }

  export type KycCaseDocumentWhereInput = {
    AND?: KycCaseDocumentWhereInput | KycCaseDocumentWhereInput[]
    OR?: KycCaseDocumentWhereInput[]
    NOT?: KycCaseDocumentWhereInput | KycCaseDocumentWhereInput[]
    id?: StringFilter<"KycCaseDocument"> | string
    kycCaseId?: StringFilter<"KycCaseDocument"> | string
    documentType?: EnumKycDocumentTypeFilter<"KycCaseDocument"> | $Enums.KycDocumentType
    level?: EnumRequirementLevelFilter<"KycCaseDocument"> | $Enums.RequirementLevel
    label?: StringNullableFilter<"KycCaseDocument"> | string | null
    status?: EnumDocumentStatusFilter<"KycCaseDocument"> | $Enums.DocumentStatus
    fileRef?: StringNullableFilter<"KycCaseDocument"> | string | null
    notes?: StringNullableFilter<"KycCaseDocument"> | string | null
    submittedAt?: DateTimeNullableFilter<"KycCaseDocument"> | Date | string | null
    reviewedAt?: DateTimeNullableFilter<"KycCaseDocument"> | Date | string | null
    createdAt?: DateTimeFilter<"KycCaseDocument"> | Date | string
    updatedAt?: DateTimeFilter<"KycCaseDocument"> | Date | string
    kycCase?: XOR<KycCaseRelationFilter, KycCaseWhereInput>
  }

  export type KycCaseDocumentOrderByWithRelationInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    documentType?: SortOrder
    level?: SortOrder
    label?: SortOrderInput | SortOrder
    status?: SortOrder
    fileRef?: SortOrderInput | SortOrder
    notes?: SortOrderInput | SortOrder
    submittedAt?: SortOrderInput | SortOrder
    reviewedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    kycCase?: KycCaseOrderByWithRelationInput
  }

  export type KycCaseDocumentWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    kycCaseId_documentType?: KycCaseDocumentKycCaseIdDocumentTypeCompoundUniqueInput
    AND?: KycCaseDocumentWhereInput | KycCaseDocumentWhereInput[]
    OR?: KycCaseDocumentWhereInput[]
    NOT?: KycCaseDocumentWhereInput | KycCaseDocumentWhereInput[]
    kycCaseId?: StringFilter<"KycCaseDocument"> | string
    documentType?: EnumKycDocumentTypeFilter<"KycCaseDocument"> | $Enums.KycDocumentType
    level?: EnumRequirementLevelFilter<"KycCaseDocument"> | $Enums.RequirementLevel
    label?: StringNullableFilter<"KycCaseDocument"> | string | null
    status?: EnumDocumentStatusFilter<"KycCaseDocument"> | $Enums.DocumentStatus
    fileRef?: StringNullableFilter<"KycCaseDocument"> | string | null
    notes?: StringNullableFilter<"KycCaseDocument"> | string | null
    submittedAt?: DateTimeNullableFilter<"KycCaseDocument"> | Date | string | null
    reviewedAt?: DateTimeNullableFilter<"KycCaseDocument"> | Date | string | null
    createdAt?: DateTimeFilter<"KycCaseDocument"> | Date | string
    updatedAt?: DateTimeFilter<"KycCaseDocument"> | Date | string
    kycCase?: XOR<KycCaseRelationFilter, KycCaseWhereInput>
  }, "id" | "kycCaseId_documentType">

  export type KycCaseDocumentOrderByWithAggregationInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    documentType?: SortOrder
    level?: SortOrder
    label?: SortOrderInput | SortOrder
    status?: SortOrder
    fileRef?: SortOrderInput | SortOrder
    notes?: SortOrderInput | SortOrder
    submittedAt?: SortOrderInput | SortOrder
    reviewedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: KycCaseDocumentCountOrderByAggregateInput
    _max?: KycCaseDocumentMaxOrderByAggregateInput
    _min?: KycCaseDocumentMinOrderByAggregateInput
  }

  export type KycCaseDocumentScalarWhereWithAggregatesInput = {
    AND?: KycCaseDocumentScalarWhereWithAggregatesInput | KycCaseDocumentScalarWhereWithAggregatesInput[]
    OR?: KycCaseDocumentScalarWhereWithAggregatesInput[]
    NOT?: KycCaseDocumentScalarWhereWithAggregatesInput | KycCaseDocumentScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"KycCaseDocument"> | string
    kycCaseId?: StringWithAggregatesFilter<"KycCaseDocument"> | string
    documentType?: EnumKycDocumentTypeWithAggregatesFilter<"KycCaseDocument"> | $Enums.KycDocumentType
    level?: EnumRequirementLevelWithAggregatesFilter<"KycCaseDocument"> | $Enums.RequirementLevel
    label?: StringNullableWithAggregatesFilter<"KycCaseDocument"> | string | null
    status?: EnumDocumentStatusWithAggregatesFilter<"KycCaseDocument"> | $Enums.DocumentStatus
    fileRef?: StringNullableWithAggregatesFilter<"KycCaseDocument"> | string | null
    notes?: StringNullableWithAggregatesFilter<"KycCaseDocument"> | string | null
    submittedAt?: DateTimeNullableWithAggregatesFilter<"KycCaseDocument"> | Date | string | null
    reviewedAt?: DateTimeNullableWithAggregatesFilter<"KycCaseDocument"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"KycCaseDocument"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"KycCaseDocument"> | Date | string
  }

  export type KycCaseDecisionWhereInput = {
    AND?: KycCaseDecisionWhereInput | KycCaseDecisionWhereInput[]
    OR?: KycCaseDecisionWhereInput[]
    NOT?: KycCaseDecisionWhereInput | KycCaseDecisionWhereInput[]
    id?: StringFilter<"KycCaseDecision"> | string
    kycCaseId?: StringFilter<"KycCaseDecision"> | string
    decision?: EnumKycDecisionStatusFilter<"KycCaseDecision"> | $Enums.KycDecisionStatus
    reason?: StringNullableFilter<"KycCaseDecision"> | string | null
    actorType?: EnumDecisionActorTypeFilter<"KycCaseDecision"> | $Enums.DecisionActorType
    actorId?: StringNullableFilter<"KycCaseDecision"> | string | null
    tierId?: StringNullableFilter<"KycCaseDecision"> | string | null
    riskScore?: FloatNullableFilter<"KycCaseDecision"> | number | null
    outstanding?: JsonNullableFilter<"KycCaseDecision">
    createdAt?: DateTimeFilter<"KycCaseDecision"> | Date | string
    kycCase?: XOR<KycCaseRelationFilter, KycCaseWhereInput>
  }

  export type KycCaseDecisionOrderByWithRelationInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    decision?: SortOrder
    reason?: SortOrderInput | SortOrder
    actorType?: SortOrder
    actorId?: SortOrderInput | SortOrder
    tierId?: SortOrderInput | SortOrder
    riskScore?: SortOrderInput | SortOrder
    outstanding?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    kycCase?: KycCaseOrderByWithRelationInput
  }

  export type KycCaseDecisionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: KycCaseDecisionWhereInput | KycCaseDecisionWhereInput[]
    OR?: KycCaseDecisionWhereInput[]
    NOT?: KycCaseDecisionWhereInput | KycCaseDecisionWhereInput[]
    kycCaseId?: StringFilter<"KycCaseDecision"> | string
    decision?: EnumKycDecisionStatusFilter<"KycCaseDecision"> | $Enums.KycDecisionStatus
    reason?: StringNullableFilter<"KycCaseDecision"> | string | null
    actorType?: EnumDecisionActorTypeFilter<"KycCaseDecision"> | $Enums.DecisionActorType
    actorId?: StringNullableFilter<"KycCaseDecision"> | string | null
    tierId?: StringNullableFilter<"KycCaseDecision"> | string | null
    riskScore?: FloatNullableFilter<"KycCaseDecision"> | number | null
    outstanding?: JsonNullableFilter<"KycCaseDecision">
    createdAt?: DateTimeFilter<"KycCaseDecision"> | Date | string
    kycCase?: XOR<KycCaseRelationFilter, KycCaseWhereInput>
  }, "id">

  export type KycCaseDecisionOrderByWithAggregationInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    decision?: SortOrder
    reason?: SortOrderInput | SortOrder
    actorType?: SortOrder
    actorId?: SortOrderInput | SortOrder
    tierId?: SortOrderInput | SortOrder
    riskScore?: SortOrderInput | SortOrder
    outstanding?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: KycCaseDecisionCountOrderByAggregateInput
    _avg?: KycCaseDecisionAvgOrderByAggregateInput
    _max?: KycCaseDecisionMaxOrderByAggregateInput
    _min?: KycCaseDecisionMinOrderByAggregateInput
    _sum?: KycCaseDecisionSumOrderByAggregateInput
  }

  export type KycCaseDecisionScalarWhereWithAggregatesInput = {
    AND?: KycCaseDecisionScalarWhereWithAggregatesInput | KycCaseDecisionScalarWhereWithAggregatesInput[]
    OR?: KycCaseDecisionScalarWhereWithAggregatesInput[]
    NOT?: KycCaseDecisionScalarWhereWithAggregatesInput | KycCaseDecisionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"KycCaseDecision"> | string
    kycCaseId?: StringWithAggregatesFilter<"KycCaseDecision"> | string
    decision?: EnumKycDecisionStatusWithAggregatesFilter<"KycCaseDecision"> | $Enums.KycDecisionStatus
    reason?: StringNullableWithAggregatesFilter<"KycCaseDecision"> | string | null
    actorType?: EnumDecisionActorTypeWithAggregatesFilter<"KycCaseDecision"> | $Enums.DecisionActorType
    actorId?: StringNullableWithAggregatesFilter<"KycCaseDecision"> | string | null
    tierId?: StringNullableWithAggregatesFilter<"KycCaseDecision"> | string | null
    riskScore?: FloatNullableWithAggregatesFilter<"KycCaseDecision"> | number | null
    outstanding?: JsonNullableWithAggregatesFilter<"KycCaseDecision">
    createdAt?: DateTimeWithAggregatesFilter<"KycCaseDecision"> | Date | string
  }

  export type VetxClientCreateInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementCreateNestedManyWithoutClientInput
    users?: VetxUserCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierCreateNestedManyWithoutClientInput
  }

  export type VetxClientUncheckedCreateInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointUncheckedCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementUncheckedCreateNestedManyWithoutClientInput
    users?: VetxUserUncheckedCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierUncheckedCreateNestedManyWithoutClientInput
  }

  export type VetxClientUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUpdateManyWithoutClientNestedInput
    users?: VetxUserUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUpdateManyWithoutClientNestedInput
  }

  export type VetxClientUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUncheckedUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUncheckedUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUncheckedUpdateManyWithoutClientNestedInput
    users?: VetxUserUncheckedUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUncheckedUpdateManyWithoutClientNestedInput
  }

  export type VetxClientCreateManyInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxClientUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxClientUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxSystemUserCreateInput = {
    id?: string
    email: string
    name: string
    passwordHash: string
    isActive?: boolean
    isSuperAdmin?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxSystemUserUncheckedCreateInput = {
    id?: string
    email: string
    name: string
    passwordHash: string
    isActive?: boolean
    isSuperAdmin?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxSystemUserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    passwordHash?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    isSuperAdmin?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxSystemUserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    passwordHash?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    isSuperAdmin?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxSystemUserCreateManyInput = {
    id?: string
    email: string
    name: string
    passwordHash: string
    isActive?: boolean
    isSuperAdmin?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxSystemUserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    passwordHash?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    isSuperAdmin?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxSystemUserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    passwordHash?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    isSuperAdmin?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxUserCreateInput = {
    id?: string
    email: string
    name: string
    role?: $Enums.VetxUserRole
    status?: $Enums.VetxUserStatus
    inviteTokenHash?: string | null
    inviteExpiresAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutUsersInput
  }

  export type VetxUserUncheckedCreateInput = {
    id?: string
    clientId: string
    email: string
    name: string
    role?: $Enums.VetxUserRole
    status?: $Enums.VetxUserStatus
    inviteTokenHash?: string | null
    inviteExpiresAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxUserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutUsersNestedInput
  }

  export type VetxUserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxUserCreateManyInput = {
    id?: string
    clientId: string
    email: string
    name: string
    role?: $Enums.VetxUserRole
    status?: $Enums.VetxUserStatus
    inviteTokenHash?: string | null
    inviteExpiresAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxUserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxUserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DocumentRequirementCreateInput = {
    id?: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
    client: VetxClientCreateNestedOneWithoutDocumentRequirementsInput
    tierLevels?: DocumentRequirementTierLevelCreateNestedManyWithoutRequirementInput
  }

  export type DocumentRequirementUncheckedCreateInput = {
    id?: string
    clientId: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
    tierLevels?: DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutRequirementInput
  }

  export type DocumentRequirementUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutDocumentRequirementsNestedInput
    tierLevels?: DocumentRequirementTierLevelUpdateManyWithoutRequirementNestedInput
  }

  export type DocumentRequirementUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    tierLevels?: DocumentRequirementTierLevelUncheckedUpdateManyWithoutRequirementNestedInput
  }

  export type DocumentRequirementCreateManyInput = {
    id?: string
    clientId: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
  }

  export type DocumentRequirementUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DocumentRequirementUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VerificationTierCreateInput = {
    id?: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutVerificationTiersInput
    requirementLevels?: DocumentRequirementTierLevelCreateNestedManyWithoutTierInput
    kycCases?: KycCaseCreateNestedManyWithoutTierInput
  }

  export type VerificationTierUncheckedCreateInput = {
    id?: string
    clientId: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    requirementLevels?: DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutTierInput
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutTierInput
  }

  export type VerificationTierUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutVerificationTiersNestedInput
    requirementLevels?: DocumentRequirementTierLevelUpdateManyWithoutTierNestedInput
    kycCases?: KycCaseUpdateManyWithoutTierNestedInput
  }

  export type VerificationTierUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    requirementLevels?: DocumentRequirementTierLevelUncheckedUpdateManyWithoutTierNestedInput
    kycCases?: KycCaseUncheckedUpdateManyWithoutTierNestedInput
  }

  export type VerificationTierCreateManyInput = {
    id?: string
    clientId: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VerificationTierUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VerificationTierUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DocumentRequirementTierLevelCreateInput = {
    id?: string
    level: $Enums.RequirementLevel
    requirement: DocumentRequirementCreateNestedOneWithoutTierLevelsInput
    tier: VerificationTierCreateNestedOneWithoutRequirementLevelsInput
  }

  export type DocumentRequirementTierLevelUncheckedCreateInput = {
    id?: string
    requirementId: string
    tierId: string
    level: $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    requirement?: DocumentRequirementUpdateOneRequiredWithoutTierLevelsNestedInput
    tier?: VerificationTierUpdateOneRequiredWithoutRequirementLevelsNestedInput
  }

  export type DocumentRequirementTierLevelUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    requirementId?: StringFieldUpdateOperationsInput | string
    tierId?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelCreateManyInput = {
    id?: string
    requirementId: string
    tierId: string
    level: $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    requirementId?: StringFieldUpdateOperationsInput | string
    tierId?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type WebhookEndpointCreateInput = {
    id?: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutWebhookEndpointsInput
    deliveries?: WebhookDeliveryCreateNestedManyWithoutEndpointInput
  }

  export type WebhookEndpointUncheckedCreateInput = {
    id?: string
    clientId: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    deliveries?: WebhookDeliveryUncheckedCreateNestedManyWithoutEndpointInput
  }

  export type WebhookEndpointUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutWebhookEndpointsNestedInput
    deliveries?: WebhookDeliveryUpdateManyWithoutEndpointNestedInput
  }

  export type WebhookEndpointUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    deliveries?: WebhookDeliveryUncheckedUpdateManyWithoutEndpointNestedInput
  }

  export type WebhookEndpointCreateManyInput = {
    id?: string
    clientId: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookEndpointUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookEndpointUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookDeliveryCreateInput = {
    id?: string
    eventId: string
    eventType: string
    payload: JsonNullValueInput | InputJsonValue
    status?: $Enums.WebhookDeliveryStatus
    attempts?: number
    nextAttemptAt?: Date | string
    lastStatusCode?: number | null
    lastError?: string | null
    deliveredAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    endpoint: WebhookEndpointCreateNestedOneWithoutDeliveriesInput
  }

  export type WebhookDeliveryUncheckedCreateInput = {
    id?: string
    endpointId: string
    eventId: string
    eventType: string
    payload: JsonNullValueInput | InputJsonValue
    status?: $Enums.WebhookDeliveryStatus
    attempts?: number
    nextAttemptAt?: Date | string
    lastStatusCode?: number | null
    lastError?: string | null
    deliveredAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookDeliveryUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endpoint?: WebhookEndpointUpdateOneRequiredWithoutDeliveriesNestedInput
  }

  export type WebhookDeliveryUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    endpointId?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookDeliveryCreateManyInput = {
    id?: string
    endpointId: string
    eventId: string
    eventType: string
    payload: JsonNullValueInput | InputJsonValue
    status?: $Enums.WebhookDeliveryStatus
    attempts?: number
    nextAttemptAt?: Date | string
    lastStatusCode?: number | null
    lastError?: string | null
    deliveredAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookDeliveryUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookDeliveryUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    endpointId?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseCreateInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutKycCasesInput
    tier?: VerificationTierCreateNestedOneWithoutKycCasesInput
    webhookEvents?: KycWebhookEventCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUncheckedCreateInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEvents?: KycWebhookEventUncheckedCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentUncheckedCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionUncheckedCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutKycCasesNestedInput
    tier?: VerificationTierUpdateOneWithoutKycCasesNestedInput
    webhookEvents?: KycWebhookEventUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEvents?: KycWebhookEventUncheckedUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUncheckedUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUncheckedUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseCreateManyInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycWebhookEventCreateInput = {
    id?: string
    provider: string
    payload: JsonNullValueInput | InputJsonValue
    receivedAt?: Date | string
    kycCase: KycCaseCreateNestedOneWithoutWebhookEventsInput
  }

  export type KycWebhookEventUncheckedCreateInput = {
    id?: string
    kycCaseId: string
    provider: string
    payload: JsonNullValueInput | InputJsonValue
    receivedAt?: Date | string
  }

  export type KycWebhookEventUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCase?: KycCaseUpdateOneRequiredWithoutWebhookEventsNestedInput
  }

  export type KycWebhookEventUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    kycCaseId?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycWebhookEventCreateManyInput = {
    id?: string
    kycCaseId: string
    provider: string
    payload: JsonNullValueInput | InputJsonValue
    receivedAt?: Date | string
  }

  export type KycWebhookEventUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycWebhookEventUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    kycCaseId?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDocumentCreateInput = {
    id?: string
    documentType: $Enums.KycDocumentType
    level?: $Enums.RequirementLevel
    label?: string | null
    status?: $Enums.DocumentStatus
    fileRef?: string | null
    notes?: string | null
    submittedAt?: Date | string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCase: KycCaseCreateNestedOneWithoutDocumentsInput
  }

  export type KycCaseDocumentUncheckedCreateInput = {
    id?: string
    kycCaseId: string
    documentType: $Enums.KycDocumentType
    level?: $Enums.RequirementLevel
    label?: string | null
    status?: $Enums.DocumentStatus
    fileRef?: string | null
    notes?: string | null
    submittedAt?: Date | string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseDocumentUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCase?: KycCaseUpdateOneRequiredWithoutDocumentsNestedInput
  }

  export type KycCaseDocumentUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    kycCaseId?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDocumentCreateManyInput = {
    id?: string
    kycCaseId: string
    documentType: $Enums.KycDocumentType
    level?: $Enums.RequirementLevel
    label?: string | null
    status?: $Enums.DocumentStatus
    fileRef?: string | null
    notes?: string | null
    submittedAt?: Date | string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseDocumentUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDocumentUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    kycCaseId?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDecisionCreateInput = {
    id?: string
    decision: $Enums.KycDecisionStatus
    reason?: string | null
    actorType: $Enums.DecisionActorType
    actorId?: string | null
    tierId?: string | null
    riskScore?: number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    kycCase: KycCaseCreateNestedOneWithoutDecisionsInput
  }

  export type KycCaseDecisionUncheckedCreateInput = {
    id?: string
    kycCaseId: string
    decision: $Enums.KycDecisionStatus
    reason?: string | null
    actorType: $Enums.DecisionActorType
    actorId?: string | null
    tierId?: string | null
    riskScore?: number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type KycCaseDecisionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCase?: KycCaseUpdateOneRequiredWithoutDecisionsNestedInput
  }

  export type KycCaseDecisionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    kycCaseId?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDecisionCreateManyInput = {
    id?: string
    kycCaseId: string
    decision: $Enums.KycDecisionStatus
    reason?: string | null
    actorType: $Enums.DecisionActorType
    actorId?: string | null
    tierId?: string | null
    riskScore?: number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type KycCaseDecisionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDecisionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    kycCaseId?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type EnumVetxClientTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxClientType | EnumVetxClientTypeFieldRefInput<$PrismaModel>
    in?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxClientTypeFilter<$PrismaModel> | $Enums.VetxClientType
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type KycCaseListRelationFilter = {
    every?: KycCaseWhereInput
    some?: KycCaseWhereInput
    none?: KycCaseWhereInput
  }

  export type WebhookEndpointListRelationFilter = {
    every?: WebhookEndpointWhereInput
    some?: WebhookEndpointWhereInput
    none?: WebhookEndpointWhereInput
  }

  export type DocumentRequirementListRelationFilter = {
    every?: DocumentRequirementWhereInput
    some?: DocumentRequirementWhereInput
    none?: DocumentRequirementWhereInput
  }

  export type VetxUserListRelationFilter = {
    every?: VetxUserWhereInput
    some?: VetxUserWhereInput
    none?: VetxUserWhereInput
  }

  export type VerificationTierListRelationFilter = {
    every?: VerificationTierWhereInput
    some?: VerificationTierWhereInput
    none?: VerificationTierWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type KycCaseOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type WebhookEndpointOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type DocumentRequirementOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type VetxUserOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type VerificationTierOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type VetxClientCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    type?: SortOrder
    keyHash?: SortOrder
    keyPrefix?: SortOrder
    isActive?: SortOrder
    lastUsedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxClientMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    type?: SortOrder
    keyHash?: SortOrder
    keyPrefix?: SortOrder
    isActive?: SortOrder
    lastUsedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxClientMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    type?: SortOrder
    keyHash?: SortOrder
    keyPrefix?: SortOrder
    isActive?: SortOrder
    lastUsedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type EnumVetxClientTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxClientType | EnumVetxClientTypeFieldRefInput<$PrismaModel>
    in?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxClientTypeWithAggregatesFilter<$PrismaModel> | $Enums.VetxClientType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumVetxClientTypeFilter<$PrismaModel>
    _max?: NestedEnumVetxClientTypeFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type VetxSystemUserCountOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    name?: SortOrder
    passwordHash?: SortOrder
    isActive?: SortOrder
    isSuperAdmin?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxSystemUserMaxOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    name?: SortOrder
    passwordHash?: SortOrder
    isActive?: SortOrder
    isSuperAdmin?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxSystemUserMinOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    name?: SortOrder
    passwordHash?: SortOrder
    isActive?: SortOrder
    isSuperAdmin?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type EnumVetxUserRoleFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserRole | EnumVetxUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserRoleFilter<$PrismaModel> | $Enums.VetxUserRole
  }

  export type EnumVetxUserStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserStatus | EnumVetxUserStatusFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserStatusFilter<$PrismaModel> | $Enums.VetxUserStatus
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type VetxClientRelationFilter = {
    is?: VetxClientWhereInput
    isNot?: VetxClientWhereInput
  }

  export type VetxUserCountOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    inviteTokenHash?: SortOrder
    inviteExpiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxUserMaxOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    inviteTokenHash?: SortOrder
    inviteExpiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VetxUserMinOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    inviteTokenHash?: SortOrder
    inviteExpiresAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type EnumVetxUserRoleWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserRole | EnumVetxUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserRoleWithAggregatesFilter<$PrismaModel> | $Enums.VetxUserRole
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumVetxUserRoleFilter<$PrismaModel>
    _max?: NestedEnumVetxUserRoleFilter<$PrismaModel>
  }

  export type EnumVetxUserStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserStatus | EnumVetxUserStatusFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserStatusWithAggregatesFilter<$PrismaModel> | $Enums.VetxUserStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumVetxUserStatusFilter<$PrismaModel>
    _max?: NestedEnumVetxUserStatusFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type EnumKybEntityTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKybEntityTypeFilter<$PrismaModel> | $Enums.KybEntityType
  }

  export type EnumKycDocumentTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDocumentType | EnumKycDocumentTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDocumentTypeFilter<$PrismaModel> | $Enums.KycDocumentType
  }

  export type EnumRequirementLevelFilter<$PrismaModel = never> = {
    equals?: $Enums.RequirementLevel | EnumRequirementLevelFieldRefInput<$PrismaModel>
    in?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    notIn?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    not?: NestedEnumRequirementLevelFilter<$PrismaModel> | $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelListRelationFilter = {
    every?: DocumentRequirementTierLevelWhereInput
    some?: DocumentRequirementTierLevelWhereInput
    none?: DocumentRequirementTierLevelWhereInput
  }

  export type DocumentRequirementTierLevelOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type DocumentRequirementClientIdEntityTypeDocumentTypeCompoundUniqueInput = {
    clientId: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
  }

  export type DocumentRequirementCountOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    entityType?: SortOrder
    documentType?: SortOrder
    label?: SortOrder
    description?: SortOrder
    level?: SortOrder
    createdAt?: SortOrder
  }

  export type DocumentRequirementMaxOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    entityType?: SortOrder
    documentType?: SortOrder
    label?: SortOrder
    description?: SortOrder
    level?: SortOrder
    createdAt?: SortOrder
  }

  export type DocumentRequirementMinOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    entityType?: SortOrder
    documentType?: SortOrder
    label?: SortOrder
    description?: SortOrder
    level?: SortOrder
    createdAt?: SortOrder
  }

  export type EnumKybEntityTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKybEntityTypeWithAggregatesFilter<$PrismaModel> | $Enums.KybEntityType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKybEntityTypeFilter<$PrismaModel>
    _max?: NestedEnumKybEntityTypeFilter<$PrismaModel>
  }

  export type EnumKycDocumentTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDocumentType | EnumKycDocumentTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDocumentTypeWithAggregatesFilter<$PrismaModel> | $Enums.KycDocumentType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycDocumentTypeFilter<$PrismaModel>
    _max?: NestedEnumKycDocumentTypeFilter<$PrismaModel>
  }

  export type EnumRequirementLevelWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.RequirementLevel | EnumRequirementLevelFieldRefInput<$PrismaModel>
    in?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    notIn?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    not?: NestedEnumRequirementLevelWithAggregatesFilter<$PrismaModel> | $Enums.RequirementLevel
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRequirementLevelFilter<$PrismaModel>
    _max?: NestedEnumRequirementLevelFilter<$PrismaModel>
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type VerificationTierClientIdCodeCompoundUniqueInput = {
    clientId: string
    code: string
  }

  export type VerificationTierClientIdRankCompoundUniqueInput = {
    clientId: string
    rank: number
  }

  export type VerificationTierCountOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    code?: SortOrder
    name?: SortOrder
    rank?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VerificationTierAvgOrderByAggregateInput = {
    rank?: SortOrder
  }

  export type VerificationTierMaxOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    code?: SortOrder
    name?: SortOrder
    rank?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VerificationTierMinOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    code?: SortOrder
    name?: SortOrder
    rank?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type VerificationTierSumOrderByAggregateInput = {
    rank?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type DocumentRequirementRelationFilter = {
    is?: DocumentRequirementWhereInput
    isNot?: DocumentRequirementWhereInput
  }

  export type VerificationTierRelationFilter = {
    is?: VerificationTierWhereInput
    isNot?: VerificationTierWhereInput
  }

  export type DocumentRequirementTierLevelRequirementIdTierIdCompoundUniqueInput = {
    requirementId: string
    tierId: string
  }

  export type DocumentRequirementTierLevelCountOrderByAggregateInput = {
    id?: SortOrder
    requirementId?: SortOrder
    tierId?: SortOrder
    level?: SortOrder
  }

  export type DocumentRequirementTierLevelMaxOrderByAggregateInput = {
    id?: SortOrder
    requirementId?: SortOrder
    tierId?: SortOrder
    level?: SortOrder
  }

  export type DocumentRequirementTierLevelMinOrderByAggregateInput = {
    id?: SortOrder
    requirementId?: SortOrder
    tierId?: SortOrder
    level?: SortOrder
  }

  export type StringNullableListFilter<$PrismaModel = never> = {
    equals?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    has?: string | StringFieldRefInput<$PrismaModel> | null
    hasEvery?: string[] | ListStringFieldRefInput<$PrismaModel>
    hasSome?: string[] | ListStringFieldRefInput<$PrismaModel>
    isEmpty?: boolean
  }

  export type WebhookDeliveryListRelationFilter = {
    every?: WebhookDeliveryWhereInput
    some?: WebhookDeliveryWhereInput
    none?: WebhookDeliveryWhereInput
  }

  export type WebhookDeliveryOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type WebhookEndpointCountOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    url?: SortOrder
    secret?: SortOrder
    description?: SortOrder
    events?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WebhookEndpointMaxOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    url?: SortOrder
    secret?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WebhookEndpointMinOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    url?: SortOrder
    secret?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }
  export type JsonFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonFilterBase<$PrismaModel>>, 'path'>>

  export type JsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type EnumWebhookDeliveryStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.WebhookDeliveryStatus | EnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    in?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumWebhookDeliveryStatusFilter<$PrismaModel> | $Enums.WebhookDeliveryStatus
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type WebhookEndpointRelationFilter = {
    is?: WebhookEndpointWhereInput
    isNot?: WebhookEndpointWhereInput
  }

  export type WebhookDeliveryCountOrderByAggregateInput = {
    id?: SortOrder
    endpointId?: SortOrder
    eventId?: SortOrder
    eventType?: SortOrder
    payload?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    nextAttemptAt?: SortOrder
    lastStatusCode?: SortOrder
    lastError?: SortOrder
    deliveredAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WebhookDeliveryAvgOrderByAggregateInput = {
    attempts?: SortOrder
    lastStatusCode?: SortOrder
  }

  export type WebhookDeliveryMaxOrderByAggregateInput = {
    id?: SortOrder
    endpointId?: SortOrder
    eventId?: SortOrder
    eventType?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    nextAttemptAt?: SortOrder
    lastStatusCode?: SortOrder
    lastError?: SortOrder
    deliveredAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WebhookDeliveryMinOrderByAggregateInput = {
    id?: SortOrder
    endpointId?: SortOrder
    eventId?: SortOrder
    eventType?: SortOrder
    status?: SortOrder
    attempts?: SortOrder
    nextAttemptAt?: SortOrder
    lastStatusCode?: SortOrder
    lastError?: SortOrder
    deliveredAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WebhookDeliverySumOrderByAggregateInput = {
    attempts?: SortOrder
    lastStatusCode?: SortOrder
  }
  export type JsonWithAggregatesFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedJsonFilter<$PrismaModel>
    _max?: NestedJsonFilter<$PrismaModel>
  }

  export type EnumWebhookDeliveryStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.WebhookDeliveryStatus | EnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    in?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumWebhookDeliveryStatusWithAggregatesFilter<$PrismaModel> | $Enums.WebhookDeliveryStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumWebhookDeliveryStatusFilter<$PrismaModel>
    _max?: NestedEnumWebhookDeliveryStatusFilter<$PrismaModel>
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type EnumKycSubjectTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KycSubjectType | EnumKycSubjectTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycSubjectTypeFilter<$PrismaModel> | $Enums.KycSubjectType
  }

  export type EnumKybEntityTypeNullableFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    not?: NestedEnumKybEntityTypeNullableFilter<$PrismaModel> | $Enums.KybEntityType | null
  }

  export type EnumKycVerificationTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KycVerificationType | EnumKycVerificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycVerificationTypeFilter<$PrismaModel> | $Enums.KycVerificationType
  }

  export type EnumKycCaseStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.KycCaseStatus | EnumKycCaseStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycCaseStatusFilter<$PrismaModel> | $Enums.KycCaseStatus
  }

  export type EnumKycDecisionStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDecisionStatus | EnumKycDecisionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDecisionStatusFilter<$PrismaModel> | $Enums.KycDecisionStatus
  }

  export type FloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }
  export type JsonNullableFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type VerificationTierNullableRelationFilter = {
    is?: VerificationTierWhereInput | null
    isNot?: VerificationTierWhereInput | null
  }

  export type KycWebhookEventListRelationFilter = {
    every?: KycWebhookEventWhereInput
    some?: KycWebhookEventWhereInput
    none?: KycWebhookEventWhereInput
  }

  export type KycCaseDocumentListRelationFilter = {
    every?: KycCaseDocumentWhereInput
    some?: KycCaseDocumentWhereInput
    none?: KycCaseDocumentWhereInput
  }

  export type KycCaseDecisionListRelationFilter = {
    every?: KycCaseDecisionWhereInput
    some?: KycCaseDecisionWhereInput
    none?: KycCaseDecisionWhereInput
  }

  export type KycWebhookEventOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type KycCaseDocumentOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type KycCaseDecisionOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type KycCaseCountOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    externalRef?: SortOrder
    subjectType?: SortOrder
    kybEntityType?: SortOrder
    tierId?: SortOrder
    verificationType?: SortOrder
    provider?: SortOrder
    status?: SortOrder
    decisionStatus?: SortOrder
    subject?: SortOrder
    providerEntityId?: SortOrder
    providerWorkflowRuntimeId?: SortOrder
    correlationId?: SortOrder
    collectionFlowUrl?: SortOrder
    riskScore?: SortOrder
    riskLabels?: SortOrder
    decisionPayload?: SortOrder
    metadata?: SortOrder
    lastWebhookAt?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type KycCaseAvgOrderByAggregateInput = {
    riskScore?: SortOrder
  }

  export type KycCaseMaxOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    externalRef?: SortOrder
    subjectType?: SortOrder
    kybEntityType?: SortOrder
    tierId?: SortOrder
    verificationType?: SortOrder
    provider?: SortOrder
    status?: SortOrder
    decisionStatus?: SortOrder
    providerEntityId?: SortOrder
    providerWorkflowRuntimeId?: SortOrder
    correlationId?: SortOrder
    collectionFlowUrl?: SortOrder
    riskScore?: SortOrder
    lastWebhookAt?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type KycCaseMinOrderByAggregateInput = {
    id?: SortOrder
    clientId?: SortOrder
    externalRef?: SortOrder
    subjectType?: SortOrder
    kybEntityType?: SortOrder
    tierId?: SortOrder
    verificationType?: SortOrder
    provider?: SortOrder
    status?: SortOrder
    decisionStatus?: SortOrder
    providerEntityId?: SortOrder
    providerWorkflowRuntimeId?: SortOrder
    correlationId?: SortOrder
    collectionFlowUrl?: SortOrder
    riskScore?: SortOrder
    lastWebhookAt?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type KycCaseSumOrderByAggregateInput = {
    riskScore?: SortOrder
  }

  export type EnumKycSubjectTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycSubjectType | EnumKycSubjectTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycSubjectTypeWithAggregatesFilter<$PrismaModel> | $Enums.KycSubjectType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycSubjectTypeFilter<$PrismaModel>
    _max?: NestedEnumKycSubjectTypeFilter<$PrismaModel>
  }

  export type EnumKybEntityTypeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    not?: NestedEnumKybEntityTypeNullableWithAggregatesFilter<$PrismaModel> | $Enums.KybEntityType | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedEnumKybEntityTypeNullableFilter<$PrismaModel>
    _max?: NestedEnumKybEntityTypeNullableFilter<$PrismaModel>
  }

  export type EnumKycVerificationTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycVerificationType | EnumKycVerificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycVerificationTypeWithAggregatesFilter<$PrismaModel> | $Enums.KycVerificationType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycVerificationTypeFilter<$PrismaModel>
    _max?: NestedEnumKycVerificationTypeFilter<$PrismaModel>
  }

  export type EnumKycCaseStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycCaseStatus | EnumKycCaseStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycCaseStatusWithAggregatesFilter<$PrismaModel> | $Enums.KycCaseStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycCaseStatusFilter<$PrismaModel>
    _max?: NestedEnumKycCaseStatusFilter<$PrismaModel>
  }

  export type EnumKycDecisionStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDecisionStatus | EnumKycDecisionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDecisionStatusWithAggregatesFilter<$PrismaModel> | $Enums.KycDecisionStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycDecisionStatusFilter<$PrismaModel>
    _max?: NestedEnumKycDecisionStatusFilter<$PrismaModel>
  }

  export type FloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }
  export type JsonNullableWithAggregatesFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedJsonNullableFilter<$PrismaModel>
    _max?: NestedJsonNullableFilter<$PrismaModel>
  }

  export type KycCaseRelationFilter = {
    is?: KycCaseWhereInput
    isNot?: KycCaseWhereInput
  }

  export type KycWebhookEventCountOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    provider?: SortOrder
    payload?: SortOrder
    receivedAt?: SortOrder
  }

  export type KycWebhookEventMaxOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    provider?: SortOrder
    receivedAt?: SortOrder
  }

  export type KycWebhookEventMinOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    provider?: SortOrder
    receivedAt?: SortOrder
  }

  export type EnumDocumentStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.DocumentStatus | EnumDocumentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocumentStatusFilter<$PrismaModel> | $Enums.DocumentStatus
  }

  export type KycCaseDocumentKycCaseIdDocumentTypeCompoundUniqueInput = {
    kycCaseId: string
    documentType: $Enums.KycDocumentType
  }

  export type KycCaseDocumentCountOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    documentType?: SortOrder
    level?: SortOrder
    label?: SortOrder
    status?: SortOrder
    fileRef?: SortOrder
    notes?: SortOrder
    submittedAt?: SortOrder
    reviewedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type KycCaseDocumentMaxOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    documentType?: SortOrder
    level?: SortOrder
    label?: SortOrder
    status?: SortOrder
    fileRef?: SortOrder
    notes?: SortOrder
    submittedAt?: SortOrder
    reviewedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type KycCaseDocumentMinOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    documentType?: SortOrder
    level?: SortOrder
    label?: SortOrder
    status?: SortOrder
    fileRef?: SortOrder
    notes?: SortOrder
    submittedAt?: SortOrder
    reviewedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type EnumDocumentStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DocumentStatus | EnumDocumentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocumentStatusWithAggregatesFilter<$PrismaModel> | $Enums.DocumentStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDocumentStatusFilter<$PrismaModel>
    _max?: NestedEnumDocumentStatusFilter<$PrismaModel>
  }

  export type EnumDecisionActorTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.DecisionActorType | EnumDecisionActorTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDecisionActorTypeFilter<$PrismaModel> | $Enums.DecisionActorType
  }

  export type KycCaseDecisionCountOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    decision?: SortOrder
    reason?: SortOrder
    actorType?: SortOrder
    actorId?: SortOrder
    tierId?: SortOrder
    riskScore?: SortOrder
    outstanding?: SortOrder
    createdAt?: SortOrder
  }

  export type KycCaseDecisionAvgOrderByAggregateInput = {
    riskScore?: SortOrder
  }

  export type KycCaseDecisionMaxOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    decision?: SortOrder
    reason?: SortOrder
    actorType?: SortOrder
    actorId?: SortOrder
    tierId?: SortOrder
    riskScore?: SortOrder
    createdAt?: SortOrder
  }

  export type KycCaseDecisionMinOrderByAggregateInput = {
    id?: SortOrder
    kycCaseId?: SortOrder
    decision?: SortOrder
    reason?: SortOrder
    actorType?: SortOrder
    actorId?: SortOrder
    tierId?: SortOrder
    riskScore?: SortOrder
    createdAt?: SortOrder
  }

  export type KycCaseDecisionSumOrderByAggregateInput = {
    riskScore?: SortOrder
  }

  export type EnumDecisionActorTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DecisionActorType | EnumDecisionActorTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDecisionActorTypeWithAggregatesFilter<$PrismaModel> | $Enums.DecisionActorType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDecisionActorTypeFilter<$PrismaModel>
    _max?: NestedEnumDecisionActorTypeFilter<$PrismaModel>
  }

  export type KycCaseCreateNestedManyWithoutClientInput = {
    create?: XOR<KycCaseCreateWithoutClientInput, KycCaseUncheckedCreateWithoutClientInput> | KycCaseCreateWithoutClientInput[] | KycCaseUncheckedCreateWithoutClientInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutClientInput | KycCaseCreateOrConnectWithoutClientInput[]
    createMany?: KycCaseCreateManyClientInputEnvelope
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
  }

  export type WebhookEndpointCreateNestedManyWithoutClientInput = {
    create?: XOR<WebhookEndpointCreateWithoutClientInput, WebhookEndpointUncheckedCreateWithoutClientInput> | WebhookEndpointCreateWithoutClientInput[] | WebhookEndpointUncheckedCreateWithoutClientInput[]
    connectOrCreate?: WebhookEndpointCreateOrConnectWithoutClientInput | WebhookEndpointCreateOrConnectWithoutClientInput[]
    createMany?: WebhookEndpointCreateManyClientInputEnvelope
    connect?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
  }

  export type DocumentRequirementCreateNestedManyWithoutClientInput = {
    create?: XOR<DocumentRequirementCreateWithoutClientInput, DocumentRequirementUncheckedCreateWithoutClientInput> | DocumentRequirementCreateWithoutClientInput[] | DocumentRequirementUncheckedCreateWithoutClientInput[]
    connectOrCreate?: DocumentRequirementCreateOrConnectWithoutClientInput | DocumentRequirementCreateOrConnectWithoutClientInput[]
    createMany?: DocumentRequirementCreateManyClientInputEnvelope
    connect?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
  }

  export type VetxUserCreateNestedManyWithoutClientInput = {
    create?: XOR<VetxUserCreateWithoutClientInput, VetxUserUncheckedCreateWithoutClientInput> | VetxUserCreateWithoutClientInput[] | VetxUserUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VetxUserCreateOrConnectWithoutClientInput | VetxUserCreateOrConnectWithoutClientInput[]
    createMany?: VetxUserCreateManyClientInputEnvelope
    connect?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
  }

  export type VerificationTierCreateNestedManyWithoutClientInput = {
    create?: XOR<VerificationTierCreateWithoutClientInput, VerificationTierUncheckedCreateWithoutClientInput> | VerificationTierCreateWithoutClientInput[] | VerificationTierUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VerificationTierCreateOrConnectWithoutClientInput | VerificationTierCreateOrConnectWithoutClientInput[]
    createMany?: VerificationTierCreateManyClientInputEnvelope
    connect?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
  }

  export type KycCaseUncheckedCreateNestedManyWithoutClientInput = {
    create?: XOR<KycCaseCreateWithoutClientInput, KycCaseUncheckedCreateWithoutClientInput> | KycCaseCreateWithoutClientInput[] | KycCaseUncheckedCreateWithoutClientInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutClientInput | KycCaseCreateOrConnectWithoutClientInput[]
    createMany?: KycCaseCreateManyClientInputEnvelope
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
  }

  export type WebhookEndpointUncheckedCreateNestedManyWithoutClientInput = {
    create?: XOR<WebhookEndpointCreateWithoutClientInput, WebhookEndpointUncheckedCreateWithoutClientInput> | WebhookEndpointCreateWithoutClientInput[] | WebhookEndpointUncheckedCreateWithoutClientInput[]
    connectOrCreate?: WebhookEndpointCreateOrConnectWithoutClientInput | WebhookEndpointCreateOrConnectWithoutClientInput[]
    createMany?: WebhookEndpointCreateManyClientInputEnvelope
    connect?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
  }

  export type DocumentRequirementUncheckedCreateNestedManyWithoutClientInput = {
    create?: XOR<DocumentRequirementCreateWithoutClientInput, DocumentRequirementUncheckedCreateWithoutClientInput> | DocumentRequirementCreateWithoutClientInput[] | DocumentRequirementUncheckedCreateWithoutClientInput[]
    connectOrCreate?: DocumentRequirementCreateOrConnectWithoutClientInput | DocumentRequirementCreateOrConnectWithoutClientInput[]
    createMany?: DocumentRequirementCreateManyClientInputEnvelope
    connect?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
  }

  export type VetxUserUncheckedCreateNestedManyWithoutClientInput = {
    create?: XOR<VetxUserCreateWithoutClientInput, VetxUserUncheckedCreateWithoutClientInput> | VetxUserCreateWithoutClientInput[] | VetxUserUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VetxUserCreateOrConnectWithoutClientInput | VetxUserCreateOrConnectWithoutClientInput[]
    createMany?: VetxUserCreateManyClientInputEnvelope
    connect?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
  }

  export type VerificationTierUncheckedCreateNestedManyWithoutClientInput = {
    create?: XOR<VerificationTierCreateWithoutClientInput, VerificationTierUncheckedCreateWithoutClientInput> | VerificationTierCreateWithoutClientInput[] | VerificationTierUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VerificationTierCreateOrConnectWithoutClientInput | VerificationTierCreateOrConnectWithoutClientInput[]
    createMany?: VerificationTierCreateManyClientInputEnvelope
    connect?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type EnumVetxClientTypeFieldUpdateOperationsInput = {
    set?: $Enums.VetxClientType
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type KycCaseUpdateManyWithoutClientNestedInput = {
    create?: XOR<KycCaseCreateWithoutClientInput, KycCaseUncheckedCreateWithoutClientInput> | KycCaseCreateWithoutClientInput[] | KycCaseUncheckedCreateWithoutClientInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutClientInput | KycCaseCreateOrConnectWithoutClientInput[]
    upsert?: KycCaseUpsertWithWhereUniqueWithoutClientInput | KycCaseUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: KycCaseCreateManyClientInputEnvelope
    set?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    disconnect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    delete?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    update?: KycCaseUpdateWithWhereUniqueWithoutClientInput | KycCaseUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: KycCaseUpdateManyWithWhereWithoutClientInput | KycCaseUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: KycCaseScalarWhereInput | KycCaseScalarWhereInput[]
  }

  export type WebhookEndpointUpdateManyWithoutClientNestedInput = {
    create?: XOR<WebhookEndpointCreateWithoutClientInput, WebhookEndpointUncheckedCreateWithoutClientInput> | WebhookEndpointCreateWithoutClientInput[] | WebhookEndpointUncheckedCreateWithoutClientInput[]
    connectOrCreate?: WebhookEndpointCreateOrConnectWithoutClientInput | WebhookEndpointCreateOrConnectWithoutClientInput[]
    upsert?: WebhookEndpointUpsertWithWhereUniqueWithoutClientInput | WebhookEndpointUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: WebhookEndpointCreateManyClientInputEnvelope
    set?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    disconnect?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    delete?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    connect?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    update?: WebhookEndpointUpdateWithWhereUniqueWithoutClientInput | WebhookEndpointUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: WebhookEndpointUpdateManyWithWhereWithoutClientInput | WebhookEndpointUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: WebhookEndpointScalarWhereInput | WebhookEndpointScalarWhereInput[]
  }

  export type DocumentRequirementUpdateManyWithoutClientNestedInput = {
    create?: XOR<DocumentRequirementCreateWithoutClientInput, DocumentRequirementUncheckedCreateWithoutClientInput> | DocumentRequirementCreateWithoutClientInput[] | DocumentRequirementUncheckedCreateWithoutClientInput[]
    connectOrCreate?: DocumentRequirementCreateOrConnectWithoutClientInput | DocumentRequirementCreateOrConnectWithoutClientInput[]
    upsert?: DocumentRequirementUpsertWithWhereUniqueWithoutClientInput | DocumentRequirementUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: DocumentRequirementCreateManyClientInputEnvelope
    set?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    disconnect?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    delete?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    connect?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    update?: DocumentRequirementUpdateWithWhereUniqueWithoutClientInput | DocumentRequirementUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: DocumentRequirementUpdateManyWithWhereWithoutClientInput | DocumentRequirementUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: DocumentRequirementScalarWhereInput | DocumentRequirementScalarWhereInput[]
  }

  export type VetxUserUpdateManyWithoutClientNestedInput = {
    create?: XOR<VetxUserCreateWithoutClientInput, VetxUserUncheckedCreateWithoutClientInput> | VetxUserCreateWithoutClientInput[] | VetxUserUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VetxUserCreateOrConnectWithoutClientInput | VetxUserCreateOrConnectWithoutClientInput[]
    upsert?: VetxUserUpsertWithWhereUniqueWithoutClientInput | VetxUserUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: VetxUserCreateManyClientInputEnvelope
    set?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    disconnect?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    delete?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    connect?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    update?: VetxUserUpdateWithWhereUniqueWithoutClientInput | VetxUserUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: VetxUserUpdateManyWithWhereWithoutClientInput | VetxUserUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: VetxUserScalarWhereInput | VetxUserScalarWhereInput[]
  }

  export type VerificationTierUpdateManyWithoutClientNestedInput = {
    create?: XOR<VerificationTierCreateWithoutClientInput, VerificationTierUncheckedCreateWithoutClientInput> | VerificationTierCreateWithoutClientInput[] | VerificationTierUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VerificationTierCreateOrConnectWithoutClientInput | VerificationTierCreateOrConnectWithoutClientInput[]
    upsert?: VerificationTierUpsertWithWhereUniqueWithoutClientInput | VerificationTierUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: VerificationTierCreateManyClientInputEnvelope
    set?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    disconnect?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    delete?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    connect?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    update?: VerificationTierUpdateWithWhereUniqueWithoutClientInput | VerificationTierUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: VerificationTierUpdateManyWithWhereWithoutClientInput | VerificationTierUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: VerificationTierScalarWhereInput | VerificationTierScalarWhereInput[]
  }

  export type KycCaseUncheckedUpdateManyWithoutClientNestedInput = {
    create?: XOR<KycCaseCreateWithoutClientInput, KycCaseUncheckedCreateWithoutClientInput> | KycCaseCreateWithoutClientInput[] | KycCaseUncheckedCreateWithoutClientInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutClientInput | KycCaseCreateOrConnectWithoutClientInput[]
    upsert?: KycCaseUpsertWithWhereUniqueWithoutClientInput | KycCaseUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: KycCaseCreateManyClientInputEnvelope
    set?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    disconnect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    delete?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    update?: KycCaseUpdateWithWhereUniqueWithoutClientInput | KycCaseUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: KycCaseUpdateManyWithWhereWithoutClientInput | KycCaseUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: KycCaseScalarWhereInput | KycCaseScalarWhereInput[]
  }

  export type WebhookEndpointUncheckedUpdateManyWithoutClientNestedInput = {
    create?: XOR<WebhookEndpointCreateWithoutClientInput, WebhookEndpointUncheckedCreateWithoutClientInput> | WebhookEndpointCreateWithoutClientInput[] | WebhookEndpointUncheckedCreateWithoutClientInput[]
    connectOrCreate?: WebhookEndpointCreateOrConnectWithoutClientInput | WebhookEndpointCreateOrConnectWithoutClientInput[]
    upsert?: WebhookEndpointUpsertWithWhereUniqueWithoutClientInput | WebhookEndpointUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: WebhookEndpointCreateManyClientInputEnvelope
    set?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    disconnect?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    delete?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    connect?: WebhookEndpointWhereUniqueInput | WebhookEndpointWhereUniqueInput[]
    update?: WebhookEndpointUpdateWithWhereUniqueWithoutClientInput | WebhookEndpointUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: WebhookEndpointUpdateManyWithWhereWithoutClientInput | WebhookEndpointUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: WebhookEndpointScalarWhereInput | WebhookEndpointScalarWhereInput[]
  }

  export type DocumentRequirementUncheckedUpdateManyWithoutClientNestedInput = {
    create?: XOR<DocumentRequirementCreateWithoutClientInput, DocumentRequirementUncheckedCreateWithoutClientInput> | DocumentRequirementCreateWithoutClientInput[] | DocumentRequirementUncheckedCreateWithoutClientInput[]
    connectOrCreate?: DocumentRequirementCreateOrConnectWithoutClientInput | DocumentRequirementCreateOrConnectWithoutClientInput[]
    upsert?: DocumentRequirementUpsertWithWhereUniqueWithoutClientInput | DocumentRequirementUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: DocumentRequirementCreateManyClientInputEnvelope
    set?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    disconnect?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    delete?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    connect?: DocumentRequirementWhereUniqueInput | DocumentRequirementWhereUniqueInput[]
    update?: DocumentRequirementUpdateWithWhereUniqueWithoutClientInput | DocumentRequirementUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: DocumentRequirementUpdateManyWithWhereWithoutClientInput | DocumentRequirementUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: DocumentRequirementScalarWhereInput | DocumentRequirementScalarWhereInput[]
  }

  export type VetxUserUncheckedUpdateManyWithoutClientNestedInput = {
    create?: XOR<VetxUserCreateWithoutClientInput, VetxUserUncheckedCreateWithoutClientInput> | VetxUserCreateWithoutClientInput[] | VetxUserUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VetxUserCreateOrConnectWithoutClientInput | VetxUserCreateOrConnectWithoutClientInput[]
    upsert?: VetxUserUpsertWithWhereUniqueWithoutClientInput | VetxUserUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: VetxUserCreateManyClientInputEnvelope
    set?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    disconnect?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    delete?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    connect?: VetxUserWhereUniqueInput | VetxUserWhereUniqueInput[]
    update?: VetxUserUpdateWithWhereUniqueWithoutClientInput | VetxUserUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: VetxUserUpdateManyWithWhereWithoutClientInput | VetxUserUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: VetxUserScalarWhereInput | VetxUserScalarWhereInput[]
  }

  export type VerificationTierUncheckedUpdateManyWithoutClientNestedInput = {
    create?: XOR<VerificationTierCreateWithoutClientInput, VerificationTierUncheckedCreateWithoutClientInput> | VerificationTierCreateWithoutClientInput[] | VerificationTierUncheckedCreateWithoutClientInput[]
    connectOrCreate?: VerificationTierCreateOrConnectWithoutClientInput | VerificationTierCreateOrConnectWithoutClientInput[]
    upsert?: VerificationTierUpsertWithWhereUniqueWithoutClientInput | VerificationTierUpsertWithWhereUniqueWithoutClientInput[]
    createMany?: VerificationTierCreateManyClientInputEnvelope
    set?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    disconnect?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    delete?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    connect?: VerificationTierWhereUniqueInput | VerificationTierWhereUniqueInput[]
    update?: VerificationTierUpdateWithWhereUniqueWithoutClientInput | VerificationTierUpdateWithWhereUniqueWithoutClientInput[]
    updateMany?: VerificationTierUpdateManyWithWhereWithoutClientInput | VerificationTierUpdateManyWithWhereWithoutClientInput[]
    deleteMany?: VerificationTierScalarWhereInput | VerificationTierScalarWhereInput[]
  }

  export type VetxClientCreateNestedOneWithoutUsersInput = {
    create?: XOR<VetxClientCreateWithoutUsersInput, VetxClientUncheckedCreateWithoutUsersInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutUsersInput
    connect?: VetxClientWhereUniqueInput
  }

  export type EnumVetxUserRoleFieldUpdateOperationsInput = {
    set?: $Enums.VetxUserRole
  }

  export type EnumVetxUserStatusFieldUpdateOperationsInput = {
    set?: $Enums.VetxUserStatus
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type VetxClientUpdateOneRequiredWithoutUsersNestedInput = {
    create?: XOR<VetxClientCreateWithoutUsersInput, VetxClientUncheckedCreateWithoutUsersInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutUsersInput
    upsert?: VetxClientUpsertWithoutUsersInput
    connect?: VetxClientWhereUniqueInput
    update?: XOR<XOR<VetxClientUpdateToOneWithWhereWithoutUsersInput, VetxClientUpdateWithoutUsersInput>, VetxClientUncheckedUpdateWithoutUsersInput>
  }

  export type VetxClientCreateNestedOneWithoutDocumentRequirementsInput = {
    create?: XOR<VetxClientCreateWithoutDocumentRequirementsInput, VetxClientUncheckedCreateWithoutDocumentRequirementsInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutDocumentRequirementsInput
    connect?: VetxClientWhereUniqueInput
  }

  export type DocumentRequirementTierLevelCreateNestedManyWithoutRequirementInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput> | DocumentRequirementTierLevelCreateWithoutRequirementInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput | DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput[]
    createMany?: DocumentRequirementTierLevelCreateManyRequirementInputEnvelope
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
  }

  export type DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutRequirementInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput> | DocumentRequirementTierLevelCreateWithoutRequirementInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput | DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput[]
    createMany?: DocumentRequirementTierLevelCreateManyRequirementInputEnvelope
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
  }

  export type EnumKybEntityTypeFieldUpdateOperationsInput = {
    set?: $Enums.KybEntityType
  }

  export type EnumKycDocumentTypeFieldUpdateOperationsInput = {
    set?: $Enums.KycDocumentType
  }

  export type EnumRequirementLevelFieldUpdateOperationsInput = {
    set?: $Enums.RequirementLevel
  }

  export type VetxClientUpdateOneRequiredWithoutDocumentRequirementsNestedInput = {
    create?: XOR<VetxClientCreateWithoutDocumentRequirementsInput, VetxClientUncheckedCreateWithoutDocumentRequirementsInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutDocumentRequirementsInput
    upsert?: VetxClientUpsertWithoutDocumentRequirementsInput
    connect?: VetxClientWhereUniqueInput
    update?: XOR<XOR<VetxClientUpdateToOneWithWhereWithoutDocumentRequirementsInput, VetxClientUpdateWithoutDocumentRequirementsInput>, VetxClientUncheckedUpdateWithoutDocumentRequirementsInput>
  }

  export type DocumentRequirementTierLevelUpdateManyWithoutRequirementNestedInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput> | DocumentRequirementTierLevelCreateWithoutRequirementInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput | DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput[]
    upsert?: DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutRequirementInput | DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutRequirementInput[]
    createMany?: DocumentRequirementTierLevelCreateManyRequirementInputEnvelope
    set?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    disconnect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    delete?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    update?: DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutRequirementInput | DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutRequirementInput[]
    updateMany?: DocumentRequirementTierLevelUpdateManyWithWhereWithoutRequirementInput | DocumentRequirementTierLevelUpdateManyWithWhereWithoutRequirementInput[]
    deleteMany?: DocumentRequirementTierLevelScalarWhereInput | DocumentRequirementTierLevelScalarWhereInput[]
  }

  export type DocumentRequirementTierLevelUncheckedUpdateManyWithoutRequirementNestedInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput> | DocumentRequirementTierLevelCreateWithoutRequirementInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput | DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput[]
    upsert?: DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutRequirementInput | DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutRequirementInput[]
    createMany?: DocumentRequirementTierLevelCreateManyRequirementInputEnvelope
    set?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    disconnect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    delete?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    update?: DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutRequirementInput | DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutRequirementInput[]
    updateMany?: DocumentRequirementTierLevelUpdateManyWithWhereWithoutRequirementInput | DocumentRequirementTierLevelUpdateManyWithWhereWithoutRequirementInput[]
    deleteMany?: DocumentRequirementTierLevelScalarWhereInput | DocumentRequirementTierLevelScalarWhereInput[]
  }

  export type VetxClientCreateNestedOneWithoutVerificationTiersInput = {
    create?: XOR<VetxClientCreateWithoutVerificationTiersInput, VetxClientUncheckedCreateWithoutVerificationTiersInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutVerificationTiersInput
    connect?: VetxClientWhereUniqueInput
  }

  export type DocumentRequirementTierLevelCreateNestedManyWithoutTierInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutTierInput, DocumentRequirementTierLevelUncheckedCreateWithoutTierInput> | DocumentRequirementTierLevelCreateWithoutTierInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutTierInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutTierInput | DocumentRequirementTierLevelCreateOrConnectWithoutTierInput[]
    createMany?: DocumentRequirementTierLevelCreateManyTierInputEnvelope
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
  }

  export type KycCaseCreateNestedManyWithoutTierInput = {
    create?: XOR<KycCaseCreateWithoutTierInput, KycCaseUncheckedCreateWithoutTierInput> | KycCaseCreateWithoutTierInput[] | KycCaseUncheckedCreateWithoutTierInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutTierInput | KycCaseCreateOrConnectWithoutTierInput[]
    createMany?: KycCaseCreateManyTierInputEnvelope
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
  }

  export type DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutTierInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutTierInput, DocumentRequirementTierLevelUncheckedCreateWithoutTierInput> | DocumentRequirementTierLevelCreateWithoutTierInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutTierInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutTierInput | DocumentRequirementTierLevelCreateOrConnectWithoutTierInput[]
    createMany?: DocumentRequirementTierLevelCreateManyTierInputEnvelope
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
  }

  export type KycCaseUncheckedCreateNestedManyWithoutTierInput = {
    create?: XOR<KycCaseCreateWithoutTierInput, KycCaseUncheckedCreateWithoutTierInput> | KycCaseCreateWithoutTierInput[] | KycCaseUncheckedCreateWithoutTierInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutTierInput | KycCaseCreateOrConnectWithoutTierInput[]
    createMany?: KycCaseCreateManyTierInputEnvelope
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type VetxClientUpdateOneRequiredWithoutVerificationTiersNestedInput = {
    create?: XOR<VetxClientCreateWithoutVerificationTiersInput, VetxClientUncheckedCreateWithoutVerificationTiersInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutVerificationTiersInput
    upsert?: VetxClientUpsertWithoutVerificationTiersInput
    connect?: VetxClientWhereUniqueInput
    update?: XOR<XOR<VetxClientUpdateToOneWithWhereWithoutVerificationTiersInput, VetxClientUpdateWithoutVerificationTiersInput>, VetxClientUncheckedUpdateWithoutVerificationTiersInput>
  }

  export type DocumentRequirementTierLevelUpdateManyWithoutTierNestedInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutTierInput, DocumentRequirementTierLevelUncheckedCreateWithoutTierInput> | DocumentRequirementTierLevelCreateWithoutTierInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutTierInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutTierInput | DocumentRequirementTierLevelCreateOrConnectWithoutTierInput[]
    upsert?: DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutTierInput | DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutTierInput[]
    createMany?: DocumentRequirementTierLevelCreateManyTierInputEnvelope
    set?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    disconnect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    delete?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    update?: DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutTierInput | DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutTierInput[]
    updateMany?: DocumentRequirementTierLevelUpdateManyWithWhereWithoutTierInput | DocumentRequirementTierLevelUpdateManyWithWhereWithoutTierInput[]
    deleteMany?: DocumentRequirementTierLevelScalarWhereInput | DocumentRequirementTierLevelScalarWhereInput[]
  }

  export type KycCaseUpdateManyWithoutTierNestedInput = {
    create?: XOR<KycCaseCreateWithoutTierInput, KycCaseUncheckedCreateWithoutTierInput> | KycCaseCreateWithoutTierInput[] | KycCaseUncheckedCreateWithoutTierInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutTierInput | KycCaseCreateOrConnectWithoutTierInput[]
    upsert?: KycCaseUpsertWithWhereUniqueWithoutTierInput | KycCaseUpsertWithWhereUniqueWithoutTierInput[]
    createMany?: KycCaseCreateManyTierInputEnvelope
    set?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    disconnect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    delete?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    update?: KycCaseUpdateWithWhereUniqueWithoutTierInput | KycCaseUpdateWithWhereUniqueWithoutTierInput[]
    updateMany?: KycCaseUpdateManyWithWhereWithoutTierInput | KycCaseUpdateManyWithWhereWithoutTierInput[]
    deleteMany?: KycCaseScalarWhereInput | KycCaseScalarWhereInput[]
  }

  export type DocumentRequirementTierLevelUncheckedUpdateManyWithoutTierNestedInput = {
    create?: XOR<DocumentRequirementTierLevelCreateWithoutTierInput, DocumentRequirementTierLevelUncheckedCreateWithoutTierInput> | DocumentRequirementTierLevelCreateWithoutTierInput[] | DocumentRequirementTierLevelUncheckedCreateWithoutTierInput[]
    connectOrCreate?: DocumentRequirementTierLevelCreateOrConnectWithoutTierInput | DocumentRequirementTierLevelCreateOrConnectWithoutTierInput[]
    upsert?: DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutTierInput | DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutTierInput[]
    createMany?: DocumentRequirementTierLevelCreateManyTierInputEnvelope
    set?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    disconnect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    delete?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    connect?: DocumentRequirementTierLevelWhereUniqueInput | DocumentRequirementTierLevelWhereUniqueInput[]
    update?: DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutTierInput | DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutTierInput[]
    updateMany?: DocumentRequirementTierLevelUpdateManyWithWhereWithoutTierInput | DocumentRequirementTierLevelUpdateManyWithWhereWithoutTierInput[]
    deleteMany?: DocumentRequirementTierLevelScalarWhereInput | DocumentRequirementTierLevelScalarWhereInput[]
  }

  export type KycCaseUncheckedUpdateManyWithoutTierNestedInput = {
    create?: XOR<KycCaseCreateWithoutTierInput, KycCaseUncheckedCreateWithoutTierInput> | KycCaseCreateWithoutTierInput[] | KycCaseUncheckedCreateWithoutTierInput[]
    connectOrCreate?: KycCaseCreateOrConnectWithoutTierInput | KycCaseCreateOrConnectWithoutTierInput[]
    upsert?: KycCaseUpsertWithWhereUniqueWithoutTierInput | KycCaseUpsertWithWhereUniqueWithoutTierInput[]
    createMany?: KycCaseCreateManyTierInputEnvelope
    set?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    disconnect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    delete?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    connect?: KycCaseWhereUniqueInput | KycCaseWhereUniqueInput[]
    update?: KycCaseUpdateWithWhereUniqueWithoutTierInput | KycCaseUpdateWithWhereUniqueWithoutTierInput[]
    updateMany?: KycCaseUpdateManyWithWhereWithoutTierInput | KycCaseUpdateManyWithWhereWithoutTierInput[]
    deleteMany?: KycCaseScalarWhereInput | KycCaseScalarWhereInput[]
  }

  export type DocumentRequirementCreateNestedOneWithoutTierLevelsInput = {
    create?: XOR<DocumentRequirementCreateWithoutTierLevelsInput, DocumentRequirementUncheckedCreateWithoutTierLevelsInput>
    connectOrCreate?: DocumentRequirementCreateOrConnectWithoutTierLevelsInput
    connect?: DocumentRequirementWhereUniqueInput
  }

  export type VerificationTierCreateNestedOneWithoutRequirementLevelsInput = {
    create?: XOR<VerificationTierCreateWithoutRequirementLevelsInput, VerificationTierUncheckedCreateWithoutRequirementLevelsInput>
    connectOrCreate?: VerificationTierCreateOrConnectWithoutRequirementLevelsInput
    connect?: VerificationTierWhereUniqueInput
  }

  export type DocumentRequirementUpdateOneRequiredWithoutTierLevelsNestedInput = {
    create?: XOR<DocumentRequirementCreateWithoutTierLevelsInput, DocumentRequirementUncheckedCreateWithoutTierLevelsInput>
    connectOrCreate?: DocumentRequirementCreateOrConnectWithoutTierLevelsInput
    upsert?: DocumentRequirementUpsertWithoutTierLevelsInput
    connect?: DocumentRequirementWhereUniqueInput
    update?: XOR<XOR<DocumentRequirementUpdateToOneWithWhereWithoutTierLevelsInput, DocumentRequirementUpdateWithoutTierLevelsInput>, DocumentRequirementUncheckedUpdateWithoutTierLevelsInput>
  }

  export type VerificationTierUpdateOneRequiredWithoutRequirementLevelsNestedInput = {
    create?: XOR<VerificationTierCreateWithoutRequirementLevelsInput, VerificationTierUncheckedCreateWithoutRequirementLevelsInput>
    connectOrCreate?: VerificationTierCreateOrConnectWithoutRequirementLevelsInput
    upsert?: VerificationTierUpsertWithoutRequirementLevelsInput
    connect?: VerificationTierWhereUniqueInput
    update?: XOR<XOR<VerificationTierUpdateToOneWithWhereWithoutRequirementLevelsInput, VerificationTierUpdateWithoutRequirementLevelsInput>, VerificationTierUncheckedUpdateWithoutRequirementLevelsInput>
  }

  export type WebhookEndpointCreateeventsInput = {
    set: string[]
  }

  export type VetxClientCreateNestedOneWithoutWebhookEndpointsInput = {
    create?: XOR<VetxClientCreateWithoutWebhookEndpointsInput, VetxClientUncheckedCreateWithoutWebhookEndpointsInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutWebhookEndpointsInput
    connect?: VetxClientWhereUniqueInput
  }

  export type WebhookDeliveryCreateNestedManyWithoutEndpointInput = {
    create?: XOR<WebhookDeliveryCreateWithoutEndpointInput, WebhookDeliveryUncheckedCreateWithoutEndpointInput> | WebhookDeliveryCreateWithoutEndpointInput[] | WebhookDeliveryUncheckedCreateWithoutEndpointInput[]
    connectOrCreate?: WebhookDeliveryCreateOrConnectWithoutEndpointInput | WebhookDeliveryCreateOrConnectWithoutEndpointInput[]
    createMany?: WebhookDeliveryCreateManyEndpointInputEnvelope
    connect?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
  }

  export type WebhookDeliveryUncheckedCreateNestedManyWithoutEndpointInput = {
    create?: XOR<WebhookDeliveryCreateWithoutEndpointInput, WebhookDeliveryUncheckedCreateWithoutEndpointInput> | WebhookDeliveryCreateWithoutEndpointInput[] | WebhookDeliveryUncheckedCreateWithoutEndpointInput[]
    connectOrCreate?: WebhookDeliveryCreateOrConnectWithoutEndpointInput | WebhookDeliveryCreateOrConnectWithoutEndpointInput[]
    createMany?: WebhookDeliveryCreateManyEndpointInputEnvelope
    connect?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
  }

  export type WebhookEndpointUpdateeventsInput = {
    set?: string[]
    push?: string | string[]
  }

  export type VetxClientUpdateOneRequiredWithoutWebhookEndpointsNestedInput = {
    create?: XOR<VetxClientCreateWithoutWebhookEndpointsInput, VetxClientUncheckedCreateWithoutWebhookEndpointsInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutWebhookEndpointsInput
    upsert?: VetxClientUpsertWithoutWebhookEndpointsInput
    connect?: VetxClientWhereUniqueInput
    update?: XOR<XOR<VetxClientUpdateToOneWithWhereWithoutWebhookEndpointsInput, VetxClientUpdateWithoutWebhookEndpointsInput>, VetxClientUncheckedUpdateWithoutWebhookEndpointsInput>
  }

  export type WebhookDeliveryUpdateManyWithoutEndpointNestedInput = {
    create?: XOR<WebhookDeliveryCreateWithoutEndpointInput, WebhookDeliveryUncheckedCreateWithoutEndpointInput> | WebhookDeliveryCreateWithoutEndpointInput[] | WebhookDeliveryUncheckedCreateWithoutEndpointInput[]
    connectOrCreate?: WebhookDeliveryCreateOrConnectWithoutEndpointInput | WebhookDeliveryCreateOrConnectWithoutEndpointInput[]
    upsert?: WebhookDeliveryUpsertWithWhereUniqueWithoutEndpointInput | WebhookDeliveryUpsertWithWhereUniqueWithoutEndpointInput[]
    createMany?: WebhookDeliveryCreateManyEndpointInputEnvelope
    set?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    disconnect?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    delete?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    connect?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    update?: WebhookDeliveryUpdateWithWhereUniqueWithoutEndpointInput | WebhookDeliveryUpdateWithWhereUniqueWithoutEndpointInput[]
    updateMany?: WebhookDeliveryUpdateManyWithWhereWithoutEndpointInput | WebhookDeliveryUpdateManyWithWhereWithoutEndpointInput[]
    deleteMany?: WebhookDeliveryScalarWhereInput | WebhookDeliveryScalarWhereInput[]
  }

  export type WebhookDeliveryUncheckedUpdateManyWithoutEndpointNestedInput = {
    create?: XOR<WebhookDeliveryCreateWithoutEndpointInput, WebhookDeliveryUncheckedCreateWithoutEndpointInput> | WebhookDeliveryCreateWithoutEndpointInput[] | WebhookDeliveryUncheckedCreateWithoutEndpointInput[]
    connectOrCreate?: WebhookDeliveryCreateOrConnectWithoutEndpointInput | WebhookDeliveryCreateOrConnectWithoutEndpointInput[]
    upsert?: WebhookDeliveryUpsertWithWhereUniqueWithoutEndpointInput | WebhookDeliveryUpsertWithWhereUniqueWithoutEndpointInput[]
    createMany?: WebhookDeliveryCreateManyEndpointInputEnvelope
    set?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    disconnect?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    delete?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    connect?: WebhookDeliveryWhereUniqueInput | WebhookDeliveryWhereUniqueInput[]
    update?: WebhookDeliveryUpdateWithWhereUniqueWithoutEndpointInput | WebhookDeliveryUpdateWithWhereUniqueWithoutEndpointInput[]
    updateMany?: WebhookDeliveryUpdateManyWithWhereWithoutEndpointInput | WebhookDeliveryUpdateManyWithWhereWithoutEndpointInput[]
    deleteMany?: WebhookDeliveryScalarWhereInput | WebhookDeliveryScalarWhereInput[]
  }

  export type WebhookEndpointCreateNestedOneWithoutDeliveriesInput = {
    create?: XOR<WebhookEndpointCreateWithoutDeliveriesInput, WebhookEndpointUncheckedCreateWithoutDeliveriesInput>
    connectOrCreate?: WebhookEndpointCreateOrConnectWithoutDeliveriesInput
    connect?: WebhookEndpointWhereUniqueInput
  }

  export type EnumWebhookDeliveryStatusFieldUpdateOperationsInput = {
    set?: $Enums.WebhookDeliveryStatus
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type WebhookEndpointUpdateOneRequiredWithoutDeliveriesNestedInput = {
    create?: XOR<WebhookEndpointCreateWithoutDeliveriesInput, WebhookEndpointUncheckedCreateWithoutDeliveriesInput>
    connectOrCreate?: WebhookEndpointCreateOrConnectWithoutDeliveriesInput
    upsert?: WebhookEndpointUpsertWithoutDeliveriesInput
    connect?: WebhookEndpointWhereUniqueInput
    update?: XOR<XOR<WebhookEndpointUpdateToOneWithWhereWithoutDeliveriesInput, WebhookEndpointUpdateWithoutDeliveriesInput>, WebhookEndpointUncheckedUpdateWithoutDeliveriesInput>
  }

  export type VetxClientCreateNestedOneWithoutKycCasesInput = {
    create?: XOR<VetxClientCreateWithoutKycCasesInput, VetxClientUncheckedCreateWithoutKycCasesInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutKycCasesInput
    connect?: VetxClientWhereUniqueInput
  }

  export type VerificationTierCreateNestedOneWithoutKycCasesInput = {
    create?: XOR<VerificationTierCreateWithoutKycCasesInput, VerificationTierUncheckedCreateWithoutKycCasesInput>
    connectOrCreate?: VerificationTierCreateOrConnectWithoutKycCasesInput
    connect?: VerificationTierWhereUniqueInput
  }

  export type KycWebhookEventCreateNestedManyWithoutKycCaseInput = {
    create?: XOR<KycWebhookEventCreateWithoutKycCaseInput, KycWebhookEventUncheckedCreateWithoutKycCaseInput> | KycWebhookEventCreateWithoutKycCaseInput[] | KycWebhookEventUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycWebhookEventCreateOrConnectWithoutKycCaseInput | KycWebhookEventCreateOrConnectWithoutKycCaseInput[]
    createMany?: KycWebhookEventCreateManyKycCaseInputEnvelope
    connect?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
  }

  export type KycCaseDocumentCreateNestedManyWithoutKycCaseInput = {
    create?: XOR<KycCaseDocumentCreateWithoutKycCaseInput, KycCaseDocumentUncheckedCreateWithoutKycCaseInput> | KycCaseDocumentCreateWithoutKycCaseInput[] | KycCaseDocumentUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDocumentCreateOrConnectWithoutKycCaseInput | KycCaseDocumentCreateOrConnectWithoutKycCaseInput[]
    createMany?: KycCaseDocumentCreateManyKycCaseInputEnvelope
    connect?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
  }

  export type KycCaseDecisionCreateNestedManyWithoutKycCaseInput = {
    create?: XOR<KycCaseDecisionCreateWithoutKycCaseInput, KycCaseDecisionUncheckedCreateWithoutKycCaseInput> | KycCaseDecisionCreateWithoutKycCaseInput[] | KycCaseDecisionUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDecisionCreateOrConnectWithoutKycCaseInput | KycCaseDecisionCreateOrConnectWithoutKycCaseInput[]
    createMany?: KycCaseDecisionCreateManyKycCaseInputEnvelope
    connect?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
  }

  export type KycWebhookEventUncheckedCreateNestedManyWithoutKycCaseInput = {
    create?: XOR<KycWebhookEventCreateWithoutKycCaseInput, KycWebhookEventUncheckedCreateWithoutKycCaseInput> | KycWebhookEventCreateWithoutKycCaseInput[] | KycWebhookEventUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycWebhookEventCreateOrConnectWithoutKycCaseInput | KycWebhookEventCreateOrConnectWithoutKycCaseInput[]
    createMany?: KycWebhookEventCreateManyKycCaseInputEnvelope
    connect?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
  }

  export type KycCaseDocumentUncheckedCreateNestedManyWithoutKycCaseInput = {
    create?: XOR<KycCaseDocumentCreateWithoutKycCaseInput, KycCaseDocumentUncheckedCreateWithoutKycCaseInput> | KycCaseDocumentCreateWithoutKycCaseInput[] | KycCaseDocumentUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDocumentCreateOrConnectWithoutKycCaseInput | KycCaseDocumentCreateOrConnectWithoutKycCaseInput[]
    createMany?: KycCaseDocumentCreateManyKycCaseInputEnvelope
    connect?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
  }

  export type KycCaseDecisionUncheckedCreateNestedManyWithoutKycCaseInput = {
    create?: XOR<KycCaseDecisionCreateWithoutKycCaseInput, KycCaseDecisionUncheckedCreateWithoutKycCaseInput> | KycCaseDecisionCreateWithoutKycCaseInput[] | KycCaseDecisionUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDecisionCreateOrConnectWithoutKycCaseInput | KycCaseDecisionCreateOrConnectWithoutKycCaseInput[]
    createMany?: KycCaseDecisionCreateManyKycCaseInputEnvelope
    connect?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
  }

  export type EnumKycSubjectTypeFieldUpdateOperationsInput = {
    set?: $Enums.KycSubjectType
  }

  export type NullableEnumKybEntityTypeFieldUpdateOperationsInput = {
    set?: $Enums.KybEntityType | null
  }

  export type EnumKycVerificationTypeFieldUpdateOperationsInput = {
    set?: $Enums.KycVerificationType
  }

  export type EnumKycCaseStatusFieldUpdateOperationsInput = {
    set?: $Enums.KycCaseStatus
  }

  export type EnumKycDecisionStatusFieldUpdateOperationsInput = {
    set?: $Enums.KycDecisionStatus
  }

  export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type VetxClientUpdateOneRequiredWithoutKycCasesNestedInput = {
    create?: XOR<VetxClientCreateWithoutKycCasesInput, VetxClientUncheckedCreateWithoutKycCasesInput>
    connectOrCreate?: VetxClientCreateOrConnectWithoutKycCasesInput
    upsert?: VetxClientUpsertWithoutKycCasesInput
    connect?: VetxClientWhereUniqueInput
    update?: XOR<XOR<VetxClientUpdateToOneWithWhereWithoutKycCasesInput, VetxClientUpdateWithoutKycCasesInput>, VetxClientUncheckedUpdateWithoutKycCasesInput>
  }

  export type VerificationTierUpdateOneWithoutKycCasesNestedInput = {
    create?: XOR<VerificationTierCreateWithoutKycCasesInput, VerificationTierUncheckedCreateWithoutKycCasesInput>
    connectOrCreate?: VerificationTierCreateOrConnectWithoutKycCasesInput
    upsert?: VerificationTierUpsertWithoutKycCasesInput
    disconnect?: VerificationTierWhereInput | boolean
    delete?: VerificationTierWhereInput | boolean
    connect?: VerificationTierWhereUniqueInput
    update?: XOR<XOR<VerificationTierUpdateToOneWithWhereWithoutKycCasesInput, VerificationTierUpdateWithoutKycCasesInput>, VerificationTierUncheckedUpdateWithoutKycCasesInput>
  }

  export type KycWebhookEventUpdateManyWithoutKycCaseNestedInput = {
    create?: XOR<KycWebhookEventCreateWithoutKycCaseInput, KycWebhookEventUncheckedCreateWithoutKycCaseInput> | KycWebhookEventCreateWithoutKycCaseInput[] | KycWebhookEventUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycWebhookEventCreateOrConnectWithoutKycCaseInput | KycWebhookEventCreateOrConnectWithoutKycCaseInput[]
    upsert?: KycWebhookEventUpsertWithWhereUniqueWithoutKycCaseInput | KycWebhookEventUpsertWithWhereUniqueWithoutKycCaseInput[]
    createMany?: KycWebhookEventCreateManyKycCaseInputEnvelope
    set?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    disconnect?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    delete?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    connect?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    update?: KycWebhookEventUpdateWithWhereUniqueWithoutKycCaseInput | KycWebhookEventUpdateWithWhereUniqueWithoutKycCaseInput[]
    updateMany?: KycWebhookEventUpdateManyWithWhereWithoutKycCaseInput | KycWebhookEventUpdateManyWithWhereWithoutKycCaseInput[]
    deleteMany?: KycWebhookEventScalarWhereInput | KycWebhookEventScalarWhereInput[]
  }

  export type KycCaseDocumentUpdateManyWithoutKycCaseNestedInput = {
    create?: XOR<KycCaseDocumentCreateWithoutKycCaseInput, KycCaseDocumentUncheckedCreateWithoutKycCaseInput> | KycCaseDocumentCreateWithoutKycCaseInput[] | KycCaseDocumentUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDocumentCreateOrConnectWithoutKycCaseInput | KycCaseDocumentCreateOrConnectWithoutKycCaseInput[]
    upsert?: KycCaseDocumentUpsertWithWhereUniqueWithoutKycCaseInput | KycCaseDocumentUpsertWithWhereUniqueWithoutKycCaseInput[]
    createMany?: KycCaseDocumentCreateManyKycCaseInputEnvelope
    set?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    disconnect?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    delete?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    connect?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    update?: KycCaseDocumentUpdateWithWhereUniqueWithoutKycCaseInput | KycCaseDocumentUpdateWithWhereUniqueWithoutKycCaseInput[]
    updateMany?: KycCaseDocumentUpdateManyWithWhereWithoutKycCaseInput | KycCaseDocumentUpdateManyWithWhereWithoutKycCaseInput[]
    deleteMany?: KycCaseDocumentScalarWhereInput | KycCaseDocumentScalarWhereInput[]
  }

  export type KycCaseDecisionUpdateManyWithoutKycCaseNestedInput = {
    create?: XOR<KycCaseDecisionCreateWithoutKycCaseInput, KycCaseDecisionUncheckedCreateWithoutKycCaseInput> | KycCaseDecisionCreateWithoutKycCaseInput[] | KycCaseDecisionUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDecisionCreateOrConnectWithoutKycCaseInput | KycCaseDecisionCreateOrConnectWithoutKycCaseInput[]
    upsert?: KycCaseDecisionUpsertWithWhereUniqueWithoutKycCaseInput | KycCaseDecisionUpsertWithWhereUniqueWithoutKycCaseInput[]
    createMany?: KycCaseDecisionCreateManyKycCaseInputEnvelope
    set?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    disconnect?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    delete?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    connect?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    update?: KycCaseDecisionUpdateWithWhereUniqueWithoutKycCaseInput | KycCaseDecisionUpdateWithWhereUniqueWithoutKycCaseInput[]
    updateMany?: KycCaseDecisionUpdateManyWithWhereWithoutKycCaseInput | KycCaseDecisionUpdateManyWithWhereWithoutKycCaseInput[]
    deleteMany?: KycCaseDecisionScalarWhereInput | KycCaseDecisionScalarWhereInput[]
  }

  export type KycWebhookEventUncheckedUpdateManyWithoutKycCaseNestedInput = {
    create?: XOR<KycWebhookEventCreateWithoutKycCaseInput, KycWebhookEventUncheckedCreateWithoutKycCaseInput> | KycWebhookEventCreateWithoutKycCaseInput[] | KycWebhookEventUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycWebhookEventCreateOrConnectWithoutKycCaseInput | KycWebhookEventCreateOrConnectWithoutKycCaseInput[]
    upsert?: KycWebhookEventUpsertWithWhereUniqueWithoutKycCaseInput | KycWebhookEventUpsertWithWhereUniqueWithoutKycCaseInput[]
    createMany?: KycWebhookEventCreateManyKycCaseInputEnvelope
    set?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    disconnect?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    delete?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    connect?: KycWebhookEventWhereUniqueInput | KycWebhookEventWhereUniqueInput[]
    update?: KycWebhookEventUpdateWithWhereUniqueWithoutKycCaseInput | KycWebhookEventUpdateWithWhereUniqueWithoutKycCaseInput[]
    updateMany?: KycWebhookEventUpdateManyWithWhereWithoutKycCaseInput | KycWebhookEventUpdateManyWithWhereWithoutKycCaseInput[]
    deleteMany?: KycWebhookEventScalarWhereInput | KycWebhookEventScalarWhereInput[]
  }

  export type KycCaseDocumentUncheckedUpdateManyWithoutKycCaseNestedInput = {
    create?: XOR<KycCaseDocumentCreateWithoutKycCaseInput, KycCaseDocumentUncheckedCreateWithoutKycCaseInput> | KycCaseDocumentCreateWithoutKycCaseInput[] | KycCaseDocumentUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDocumentCreateOrConnectWithoutKycCaseInput | KycCaseDocumentCreateOrConnectWithoutKycCaseInput[]
    upsert?: KycCaseDocumentUpsertWithWhereUniqueWithoutKycCaseInput | KycCaseDocumentUpsertWithWhereUniqueWithoutKycCaseInput[]
    createMany?: KycCaseDocumentCreateManyKycCaseInputEnvelope
    set?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    disconnect?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    delete?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    connect?: KycCaseDocumentWhereUniqueInput | KycCaseDocumentWhereUniqueInput[]
    update?: KycCaseDocumentUpdateWithWhereUniqueWithoutKycCaseInput | KycCaseDocumentUpdateWithWhereUniqueWithoutKycCaseInput[]
    updateMany?: KycCaseDocumentUpdateManyWithWhereWithoutKycCaseInput | KycCaseDocumentUpdateManyWithWhereWithoutKycCaseInput[]
    deleteMany?: KycCaseDocumentScalarWhereInput | KycCaseDocumentScalarWhereInput[]
  }

  export type KycCaseDecisionUncheckedUpdateManyWithoutKycCaseNestedInput = {
    create?: XOR<KycCaseDecisionCreateWithoutKycCaseInput, KycCaseDecisionUncheckedCreateWithoutKycCaseInput> | KycCaseDecisionCreateWithoutKycCaseInput[] | KycCaseDecisionUncheckedCreateWithoutKycCaseInput[]
    connectOrCreate?: KycCaseDecisionCreateOrConnectWithoutKycCaseInput | KycCaseDecisionCreateOrConnectWithoutKycCaseInput[]
    upsert?: KycCaseDecisionUpsertWithWhereUniqueWithoutKycCaseInput | KycCaseDecisionUpsertWithWhereUniqueWithoutKycCaseInput[]
    createMany?: KycCaseDecisionCreateManyKycCaseInputEnvelope
    set?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    disconnect?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    delete?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    connect?: KycCaseDecisionWhereUniqueInput | KycCaseDecisionWhereUniqueInput[]
    update?: KycCaseDecisionUpdateWithWhereUniqueWithoutKycCaseInput | KycCaseDecisionUpdateWithWhereUniqueWithoutKycCaseInput[]
    updateMany?: KycCaseDecisionUpdateManyWithWhereWithoutKycCaseInput | KycCaseDecisionUpdateManyWithWhereWithoutKycCaseInput[]
    deleteMany?: KycCaseDecisionScalarWhereInput | KycCaseDecisionScalarWhereInput[]
  }

  export type KycCaseCreateNestedOneWithoutWebhookEventsInput = {
    create?: XOR<KycCaseCreateWithoutWebhookEventsInput, KycCaseUncheckedCreateWithoutWebhookEventsInput>
    connectOrCreate?: KycCaseCreateOrConnectWithoutWebhookEventsInput
    connect?: KycCaseWhereUniqueInput
  }

  export type KycCaseUpdateOneRequiredWithoutWebhookEventsNestedInput = {
    create?: XOR<KycCaseCreateWithoutWebhookEventsInput, KycCaseUncheckedCreateWithoutWebhookEventsInput>
    connectOrCreate?: KycCaseCreateOrConnectWithoutWebhookEventsInput
    upsert?: KycCaseUpsertWithoutWebhookEventsInput
    connect?: KycCaseWhereUniqueInput
    update?: XOR<XOR<KycCaseUpdateToOneWithWhereWithoutWebhookEventsInput, KycCaseUpdateWithoutWebhookEventsInput>, KycCaseUncheckedUpdateWithoutWebhookEventsInput>
  }

  export type KycCaseCreateNestedOneWithoutDocumentsInput = {
    create?: XOR<KycCaseCreateWithoutDocumentsInput, KycCaseUncheckedCreateWithoutDocumentsInput>
    connectOrCreate?: KycCaseCreateOrConnectWithoutDocumentsInput
    connect?: KycCaseWhereUniqueInput
  }

  export type EnumDocumentStatusFieldUpdateOperationsInput = {
    set?: $Enums.DocumentStatus
  }

  export type KycCaseUpdateOneRequiredWithoutDocumentsNestedInput = {
    create?: XOR<KycCaseCreateWithoutDocumentsInput, KycCaseUncheckedCreateWithoutDocumentsInput>
    connectOrCreate?: KycCaseCreateOrConnectWithoutDocumentsInput
    upsert?: KycCaseUpsertWithoutDocumentsInput
    connect?: KycCaseWhereUniqueInput
    update?: XOR<XOR<KycCaseUpdateToOneWithWhereWithoutDocumentsInput, KycCaseUpdateWithoutDocumentsInput>, KycCaseUncheckedUpdateWithoutDocumentsInput>
  }

  export type KycCaseCreateNestedOneWithoutDecisionsInput = {
    create?: XOR<KycCaseCreateWithoutDecisionsInput, KycCaseUncheckedCreateWithoutDecisionsInput>
    connectOrCreate?: KycCaseCreateOrConnectWithoutDecisionsInput
    connect?: KycCaseWhereUniqueInput
  }

  export type EnumDecisionActorTypeFieldUpdateOperationsInput = {
    set?: $Enums.DecisionActorType
  }

  export type KycCaseUpdateOneRequiredWithoutDecisionsNestedInput = {
    create?: XOR<KycCaseCreateWithoutDecisionsInput, KycCaseUncheckedCreateWithoutDecisionsInput>
    connectOrCreate?: KycCaseCreateOrConnectWithoutDecisionsInput
    upsert?: KycCaseUpsertWithoutDecisionsInput
    connect?: KycCaseWhereUniqueInput
    update?: XOR<XOR<KycCaseUpdateToOneWithWhereWithoutDecisionsInput, KycCaseUpdateWithoutDecisionsInput>, KycCaseUncheckedUpdateWithoutDecisionsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedEnumVetxClientTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxClientType | EnumVetxClientTypeFieldRefInput<$PrismaModel>
    in?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxClientTypeFilter<$PrismaModel> | $Enums.VetxClientType
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedEnumVetxClientTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxClientType | EnumVetxClientTypeFieldRefInput<$PrismaModel>
    in?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxClientType[] | ListEnumVetxClientTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxClientTypeWithAggregatesFilter<$PrismaModel> | $Enums.VetxClientType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumVetxClientTypeFilter<$PrismaModel>
    _max?: NestedEnumVetxClientTypeFilter<$PrismaModel>
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedEnumVetxUserRoleFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserRole | EnumVetxUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserRoleFilter<$PrismaModel> | $Enums.VetxUserRole
  }

  export type NestedEnumVetxUserStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserStatus | EnumVetxUserStatusFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserStatusFilter<$PrismaModel> | $Enums.VetxUserStatus
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedEnumVetxUserRoleWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserRole | EnumVetxUserRoleFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserRole[] | ListEnumVetxUserRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserRoleWithAggregatesFilter<$PrismaModel> | $Enums.VetxUserRole
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumVetxUserRoleFilter<$PrismaModel>
    _max?: NestedEnumVetxUserRoleFilter<$PrismaModel>
  }

  export type NestedEnumVetxUserStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.VetxUserStatus | EnumVetxUserStatusFieldRefInput<$PrismaModel>
    in?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.VetxUserStatus[] | ListEnumVetxUserStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumVetxUserStatusWithAggregatesFilter<$PrismaModel> | $Enums.VetxUserStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumVetxUserStatusFilter<$PrismaModel>
    _max?: NestedEnumVetxUserStatusFilter<$PrismaModel>
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedEnumKybEntityTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKybEntityTypeFilter<$PrismaModel> | $Enums.KybEntityType
  }

  export type NestedEnumKycDocumentTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDocumentType | EnumKycDocumentTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDocumentTypeFilter<$PrismaModel> | $Enums.KycDocumentType
  }

  export type NestedEnumRequirementLevelFilter<$PrismaModel = never> = {
    equals?: $Enums.RequirementLevel | EnumRequirementLevelFieldRefInput<$PrismaModel>
    in?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    notIn?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    not?: NestedEnumRequirementLevelFilter<$PrismaModel> | $Enums.RequirementLevel
  }

  export type NestedEnumKybEntityTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKybEntityTypeWithAggregatesFilter<$PrismaModel> | $Enums.KybEntityType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKybEntityTypeFilter<$PrismaModel>
    _max?: NestedEnumKybEntityTypeFilter<$PrismaModel>
  }

  export type NestedEnumKycDocumentTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDocumentType | EnumKycDocumentTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDocumentType[] | ListEnumKycDocumentTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDocumentTypeWithAggregatesFilter<$PrismaModel> | $Enums.KycDocumentType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycDocumentTypeFilter<$PrismaModel>
    _max?: NestedEnumKycDocumentTypeFilter<$PrismaModel>
  }

  export type NestedEnumRequirementLevelWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.RequirementLevel | EnumRequirementLevelFieldRefInput<$PrismaModel>
    in?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    notIn?: $Enums.RequirementLevel[] | ListEnumRequirementLevelFieldRefInput<$PrismaModel>
    not?: NestedEnumRequirementLevelWithAggregatesFilter<$PrismaModel> | $Enums.RequirementLevel
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRequirementLevelFilter<$PrismaModel>
    _max?: NestedEnumRequirementLevelFilter<$PrismaModel>
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedEnumWebhookDeliveryStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.WebhookDeliveryStatus | EnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    in?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumWebhookDeliveryStatusFilter<$PrismaModel> | $Enums.WebhookDeliveryStatus
  }
  export type NestedJsonFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<NestedJsonFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type NestedEnumWebhookDeliveryStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.WebhookDeliveryStatus | EnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    in?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.WebhookDeliveryStatus[] | ListEnumWebhookDeliveryStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumWebhookDeliveryStatusWithAggregatesFilter<$PrismaModel> | $Enums.WebhookDeliveryStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumWebhookDeliveryStatusFilter<$PrismaModel>
    _max?: NestedEnumWebhookDeliveryStatusFilter<$PrismaModel>
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedEnumKycSubjectTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KycSubjectType | EnumKycSubjectTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycSubjectTypeFilter<$PrismaModel> | $Enums.KycSubjectType
  }

  export type NestedEnumKybEntityTypeNullableFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    not?: NestedEnumKybEntityTypeNullableFilter<$PrismaModel> | $Enums.KybEntityType | null
  }

  export type NestedEnumKycVerificationTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.KycVerificationType | EnumKycVerificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycVerificationTypeFilter<$PrismaModel> | $Enums.KycVerificationType
  }

  export type NestedEnumKycCaseStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.KycCaseStatus | EnumKycCaseStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycCaseStatusFilter<$PrismaModel> | $Enums.KycCaseStatus
  }

  export type NestedEnumKycDecisionStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDecisionStatus | EnumKycDecisionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDecisionStatusFilter<$PrismaModel> | $Enums.KycDecisionStatus
  }

  export type NestedEnumKycSubjectTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycSubjectType | EnumKycSubjectTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycSubjectType[] | ListEnumKycSubjectTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycSubjectTypeWithAggregatesFilter<$PrismaModel> | $Enums.KycSubjectType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycSubjectTypeFilter<$PrismaModel>
    _max?: NestedEnumKycSubjectTypeFilter<$PrismaModel>
  }

  export type NestedEnumKybEntityTypeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KybEntityType | EnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    in?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.KybEntityType[] | ListEnumKybEntityTypeFieldRefInput<$PrismaModel> | null
    not?: NestedEnumKybEntityTypeNullableWithAggregatesFilter<$PrismaModel> | $Enums.KybEntityType | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedEnumKybEntityTypeNullableFilter<$PrismaModel>
    _max?: NestedEnumKybEntityTypeNullableFilter<$PrismaModel>
  }

  export type NestedEnumKycVerificationTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycVerificationType | EnumKycVerificationTypeFieldRefInput<$PrismaModel>
    in?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycVerificationType[] | ListEnumKycVerificationTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumKycVerificationTypeWithAggregatesFilter<$PrismaModel> | $Enums.KycVerificationType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycVerificationTypeFilter<$PrismaModel>
    _max?: NestedEnumKycVerificationTypeFilter<$PrismaModel>
  }

  export type NestedEnumKycCaseStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycCaseStatus | EnumKycCaseStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycCaseStatus[] | ListEnumKycCaseStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycCaseStatusWithAggregatesFilter<$PrismaModel> | $Enums.KycCaseStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycCaseStatusFilter<$PrismaModel>
    _max?: NestedEnumKycCaseStatusFilter<$PrismaModel>
  }

  export type NestedEnumKycDecisionStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.KycDecisionStatus | EnumKycDecisionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.KycDecisionStatus[] | ListEnumKycDecisionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumKycDecisionStatusWithAggregatesFilter<$PrismaModel> | $Enums.KycDecisionStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumKycDecisionStatusFilter<$PrismaModel>
    _max?: NestedEnumKycDecisionStatusFilter<$PrismaModel>
  }

  export type NestedFloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }
  export type NestedJsonNullableFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<NestedJsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type NestedEnumDocumentStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.DocumentStatus | EnumDocumentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocumentStatusFilter<$PrismaModel> | $Enums.DocumentStatus
  }

  export type NestedEnumDocumentStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DocumentStatus | EnumDocumentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocumentStatus[] | ListEnumDocumentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocumentStatusWithAggregatesFilter<$PrismaModel> | $Enums.DocumentStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDocumentStatusFilter<$PrismaModel>
    _max?: NestedEnumDocumentStatusFilter<$PrismaModel>
  }

  export type NestedEnumDecisionActorTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.DecisionActorType | EnumDecisionActorTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDecisionActorTypeFilter<$PrismaModel> | $Enums.DecisionActorType
  }

  export type NestedEnumDecisionActorTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DecisionActorType | EnumDecisionActorTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DecisionActorType[] | ListEnumDecisionActorTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDecisionActorTypeWithAggregatesFilter<$PrismaModel> | $Enums.DecisionActorType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDecisionActorTypeFilter<$PrismaModel>
    _max?: NestedEnumDecisionActorTypeFilter<$PrismaModel>
  }

  export type KycCaseCreateWithoutClientInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    tier?: VerificationTierCreateNestedOneWithoutKycCasesInput
    webhookEvents?: KycWebhookEventCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUncheckedCreateWithoutClientInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEvents?: KycWebhookEventUncheckedCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentUncheckedCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionUncheckedCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseCreateOrConnectWithoutClientInput = {
    where: KycCaseWhereUniqueInput
    create: XOR<KycCaseCreateWithoutClientInput, KycCaseUncheckedCreateWithoutClientInput>
  }

  export type KycCaseCreateManyClientInputEnvelope = {
    data: KycCaseCreateManyClientInput | KycCaseCreateManyClientInput[]
    skipDuplicates?: boolean
  }

  export type WebhookEndpointCreateWithoutClientInput = {
    id?: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    deliveries?: WebhookDeliveryCreateNestedManyWithoutEndpointInput
  }

  export type WebhookEndpointUncheckedCreateWithoutClientInput = {
    id?: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    deliveries?: WebhookDeliveryUncheckedCreateNestedManyWithoutEndpointInput
  }

  export type WebhookEndpointCreateOrConnectWithoutClientInput = {
    where: WebhookEndpointWhereUniqueInput
    create: XOR<WebhookEndpointCreateWithoutClientInput, WebhookEndpointUncheckedCreateWithoutClientInput>
  }

  export type WebhookEndpointCreateManyClientInputEnvelope = {
    data: WebhookEndpointCreateManyClientInput | WebhookEndpointCreateManyClientInput[]
    skipDuplicates?: boolean
  }

  export type DocumentRequirementCreateWithoutClientInput = {
    id?: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
    tierLevels?: DocumentRequirementTierLevelCreateNestedManyWithoutRequirementInput
  }

  export type DocumentRequirementUncheckedCreateWithoutClientInput = {
    id?: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
    tierLevels?: DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutRequirementInput
  }

  export type DocumentRequirementCreateOrConnectWithoutClientInput = {
    where: DocumentRequirementWhereUniqueInput
    create: XOR<DocumentRequirementCreateWithoutClientInput, DocumentRequirementUncheckedCreateWithoutClientInput>
  }

  export type DocumentRequirementCreateManyClientInputEnvelope = {
    data: DocumentRequirementCreateManyClientInput | DocumentRequirementCreateManyClientInput[]
    skipDuplicates?: boolean
  }

  export type VetxUserCreateWithoutClientInput = {
    id?: string
    email: string
    name: string
    role?: $Enums.VetxUserRole
    status?: $Enums.VetxUserStatus
    inviteTokenHash?: string | null
    inviteExpiresAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxUserUncheckedCreateWithoutClientInput = {
    id?: string
    email: string
    name: string
    role?: $Enums.VetxUserRole
    status?: $Enums.VetxUserStatus
    inviteTokenHash?: string | null
    inviteExpiresAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VetxUserCreateOrConnectWithoutClientInput = {
    where: VetxUserWhereUniqueInput
    create: XOR<VetxUserCreateWithoutClientInput, VetxUserUncheckedCreateWithoutClientInput>
  }

  export type VetxUserCreateManyClientInputEnvelope = {
    data: VetxUserCreateManyClientInput | VetxUserCreateManyClientInput[]
    skipDuplicates?: boolean
  }

  export type VerificationTierCreateWithoutClientInput = {
    id?: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    requirementLevels?: DocumentRequirementTierLevelCreateNestedManyWithoutTierInput
    kycCases?: KycCaseCreateNestedManyWithoutTierInput
  }

  export type VerificationTierUncheckedCreateWithoutClientInput = {
    id?: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    requirementLevels?: DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutTierInput
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutTierInput
  }

  export type VerificationTierCreateOrConnectWithoutClientInput = {
    where: VerificationTierWhereUniqueInput
    create: XOR<VerificationTierCreateWithoutClientInput, VerificationTierUncheckedCreateWithoutClientInput>
  }

  export type VerificationTierCreateManyClientInputEnvelope = {
    data: VerificationTierCreateManyClientInput | VerificationTierCreateManyClientInput[]
    skipDuplicates?: boolean
  }

  export type KycCaseUpsertWithWhereUniqueWithoutClientInput = {
    where: KycCaseWhereUniqueInput
    update: XOR<KycCaseUpdateWithoutClientInput, KycCaseUncheckedUpdateWithoutClientInput>
    create: XOR<KycCaseCreateWithoutClientInput, KycCaseUncheckedCreateWithoutClientInput>
  }

  export type KycCaseUpdateWithWhereUniqueWithoutClientInput = {
    where: KycCaseWhereUniqueInput
    data: XOR<KycCaseUpdateWithoutClientInput, KycCaseUncheckedUpdateWithoutClientInput>
  }

  export type KycCaseUpdateManyWithWhereWithoutClientInput = {
    where: KycCaseScalarWhereInput
    data: XOR<KycCaseUpdateManyMutationInput, KycCaseUncheckedUpdateManyWithoutClientInput>
  }

  export type KycCaseScalarWhereInput = {
    AND?: KycCaseScalarWhereInput | KycCaseScalarWhereInput[]
    OR?: KycCaseScalarWhereInput[]
    NOT?: KycCaseScalarWhereInput | KycCaseScalarWhereInput[]
    id?: StringFilter<"KycCase"> | string
    clientId?: StringFilter<"KycCase"> | string
    externalRef?: StringNullableFilter<"KycCase"> | string | null
    subjectType?: EnumKycSubjectTypeFilter<"KycCase"> | $Enums.KycSubjectType
    kybEntityType?: EnumKybEntityTypeNullableFilter<"KycCase"> | $Enums.KybEntityType | null
    tierId?: StringNullableFilter<"KycCase"> | string | null
    verificationType?: EnumKycVerificationTypeFilter<"KycCase"> | $Enums.KycVerificationType
    provider?: StringFilter<"KycCase"> | string
    status?: EnumKycCaseStatusFilter<"KycCase"> | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFilter<"KycCase"> | $Enums.KycDecisionStatus
    subject?: JsonFilter<"KycCase">
    providerEntityId?: StringNullableFilter<"KycCase"> | string | null
    providerWorkflowRuntimeId?: StringNullableFilter<"KycCase"> | string | null
    correlationId?: StringNullableFilter<"KycCase"> | string | null
    collectionFlowUrl?: StringNullableFilter<"KycCase"> | string | null
    riskScore?: FloatNullableFilter<"KycCase"> | number | null
    riskLabels?: JsonNullableFilter<"KycCase">
    decisionPayload?: JsonNullableFilter<"KycCase">
    metadata?: JsonNullableFilter<"KycCase">
    lastWebhookAt?: DateTimeNullableFilter<"KycCase"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"KycCase"> | Date | string | null
    createdAt?: DateTimeFilter<"KycCase"> | Date | string
    updatedAt?: DateTimeFilter<"KycCase"> | Date | string
  }

  export type WebhookEndpointUpsertWithWhereUniqueWithoutClientInput = {
    where: WebhookEndpointWhereUniqueInput
    update: XOR<WebhookEndpointUpdateWithoutClientInput, WebhookEndpointUncheckedUpdateWithoutClientInput>
    create: XOR<WebhookEndpointCreateWithoutClientInput, WebhookEndpointUncheckedCreateWithoutClientInput>
  }

  export type WebhookEndpointUpdateWithWhereUniqueWithoutClientInput = {
    where: WebhookEndpointWhereUniqueInput
    data: XOR<WebhookEndpointUpdateWithoutClientInput, WebhookEndpointUncheckedUpdateWithoutClientInput>
  }

  export type WebhookEndpointUpdateManyWithWhereWithoutClientInput = {
    where: WebhookEndpointScalarWhereInput
    data: XOR<WebhookEndpointUpdateManyMutationInput, WebhookEndpointUncheckedUpdateManyWithoutClientInput>
  }

  export type WebhookEndpointScalarWhereInput = {
    AND?: WebhookEndpointScalarWhereInput | WebhookEndpointScalarWhereInput[]
    OR?: WebhookEndpointScalarWhereInput[]
    NOT?: WebhookEndpointScalarWhereInput | WebhookEndpointScalarWhereInput[]
    id?: StringFilter<"WebhookEndpoint"> | string
    clientId?: StringFilter<"WebhookEndpoint"> | string
    url?: StringFilter<"WebhookEndpoint"> | string
    secret?: StringFilter<"WebhookEndpoint"> | string
    description?: StringNullableFilter<"WebhookEndpoint"> | string | null
    events?: StringNullableListFilter<"WebhookEndpoint">
    isActive?: BoolFilter<"WebhookEndpoint"> | boolean
    createdAt?: DateTimeFilter<"WebhookEndpoint"> | Date | string
    updatedAt?: DateTimeFilter<"WebhookEndpoint"> | Date | string
  }

  export type DocumentRequirementUpsertWithWhereUniqueWithoutClientInput = {
    where: DocumentRequirementWhereUniqueInput
    update: XOR<DocumentRequirementUpdateWithoutClientInput, DocumentRequirementUncheckedUpdateWithoutClientInput>
    create: XOR<DocumentRequirementCreateWithoutClientInput, DocumentRequirementUncheckedCreateWithoutClientInput>
  }

  export type DocumentRequirementUpdateWithWhereUniqueWithoutClientInput = {
    where: DocumentRequirementWhereUniqueInput
    data: XOR<DocumentRequirementUpdateWithoutClientInput, DocumentRequirementUncheckedUpdateWithoutClientInput>
  }

  export type DocumentRequirementUpdateManyWithWhereWithoutClientInput = {
    where: DocumentRequirementScalarWhereInput
    data: XOR<DocumentRequirementUpdateManyMutationInput, DocumentRequirementUncheckedUpdateManyWithoutClientInput>
  }

  export type DocumentRequirementScalarWhereInput = {
    AND?: DocumentRequirementScalarWhereInput | DocumentRequirementScalarWhereInput[]
    OR?: DocumentRequirementScalarWhereInput[]
    NOT?: DocumentRequirementScalarWhereInput | DocumentRequirementScalarWhereInput[]
    id?: StringFilter<"DocumentRequirement"> | string
    clientId?: StringFilter<"DocumentRequirement"> | string
    entityType?: EnumKybEntityTypeFilter<"DocumentRequirement"> | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFilter<"DocumentRequirement"> | $Enums.KycDocumentType
    label?: StringFilter<"DocumentRequirement"> | string
    description?: StringNullableFilter<"DocumentRequirement"> | string | null
    level?: EnumRequirementLevelFilter<"DocumentRequirement"> | $Enums.RequirementLevel
    createdAt?: DateTimeFilter<"DocumentRequirement"> | Date | string
  }

  export type VetxUserUpsertWithWhereUniqueWithoutClientInput = {
    where: VetxUserWhereUniqueInput
    update: XOR<VetxUserUpdateWithoutClientInput, VetxUserUncheckedUpdateWithoutClientInput>
    create: XOR<VetxUserCreateWithoutClientInput, VetxUserUncheckedCreateWithoutClientInput>
  }

  export type VetxUserUpdateWithWhereUniqueWithoutClientInput = {
    where: VetxUserWhereUniqueInput
    data: XOR<VetxUserUpdateWithoutClientInput, VetxUserUncheckedUpdateWithoutClientInput>
  }

  export type VetxUserUpdateManyWithWhereWithoutClientInput = {
    where: VetxUserScalarWhereInput
    data: XOR<VetxUserUpdateManyMutationInput, VetxUserUncheckedUpdateManyWithoutClientInput>
  }

  export type VetxUserScalarWhereInput = {
    AND?: VetxUserScalarWhereInput | VetxUserScalarWhereInput[]
    OR?: VetxUserScalarWhereInput[]
    NOT?: VetxUserScalarWhereInput | VetxUserScalarWhereInput[]
    id?: StringFilter<"VetxUser"> | string
    clientId?: StringFilter<"VetxUser"> | string
    email?: StringFilter<"VetxUser"> | string
    name?: StringFilter<"VetxUser"> | string
    role?: EnumVetxUserRoleFilter<"VetxUser"> | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFilter<"VetxUser"> | $Enums.VetxUserStatus
    inviteTokenHash?: StringNullableFilter<"VetxUser"> | string | null
    inviteExpiresAt?: DateTimeNullableFilter<"VetxUser"> | Date | string | null
    createdAt?: DateTimeFilter<"VetxUser"> | Date | string
    updatedAt?: DateTimeFilter<"VetxUser"> | Date | string
  }

  export type VerificationTierUpsertWithWhereUniqueWithoutClientInput = {
    where: VerificationTierWhereUniqueInput
    update: XOR<VerificationTierUpdateWithoutClientInput, VerificationTierUncheckedUpdateWithoutClientInput>
    create: XOR<VerificationTierCreateWithoutClientInput, VerificationTierUncheckedCreateWithoutClientInput>
  }

  export type VerificationTierUpdateWithWhereUniqueWithoutClientInput = {
    where: VerificationTierWhereUniqueInput
    data: XOR<VerificationTierUpdateWithoutClientInput, VerificationTierUncheckedUpdateWithoutClientInput>
  }

  export type VerificationTierUpdateManyWithWhereWithoutClientInput = {
    where: VerificationTierScalarWhereInput
    data: XOR<VerificationTierUpdateManyMutationInput, VerificationTierUncheckedUpdateManyWithoutClientInput>
  }

  export type VerificationTierScalarWhereInput = {
    AND?: VerificationTierScalarWhereInput | VerificationTierScalarWhereInput[]
    OR?: VerificationTierScalarWhereInput[]
    NOT?: VerificationTierScalarWhereInput | VerificationTierScalarWhereInput[]
    id?: StringFilter<"VerificationTier"> | string
    clientId?: StringFilter<"VerificationTier"> | string
    code?: StringFilter<"VerificationTier"> | string
    name?: StringFilter<"VerificationTier"> | string
    rank?: IntFilter<"VerificationTier"> | number
    description?: StringNullableFilter<"VerificationTier"> | string | null
    createdAt?: DateTimeFilter<"VerificationTier"> | Date | string
    updatedAt?: DateTimeFilter<"VerificationTier"> | Date | string
  }

  export type VetxClientCreateWithoutUsersInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierCreateNestedManyWithoutClientInput
  }

  export type VetxClientUncheckedCreateWithoutUsersInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointUncheckedCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementUncheckedCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierUncheckedCreateNestedManyWithoutClientInput
  }

  export type VetxClientCreateOrConnectWithoutUsersInput = {
    where: VetxClientWhereUniqueInput
    create: XOR<VetxClientCreateWithoutUsersInput, VetxClientUncheckedCreateWithoutUsersInput>
  }

  export type VetxClientUpsertWithoutUsersInput = {
    update: XOR<VetxClientUpdateWithoutUsersInput, VetxClientUncheckedUpdateWithoutUsersInput>
    create: XOR<VetxClientCreateWithoutUsersInput, VetxClientUncheckedCreateWithoutUsersInput>
    where?: VetxClientWhereInput
  }

  export type VetxClientUpdateToOneWithWhereWithoutUsersInput = {
    where?: VetxClientWhereInput
    data: XOR<VetxClientUpdateWithoutUsersInput, VetxClientUncheckedUpdateWithoutUsersInput>
  }

  export type VetxClientUpdateWithoutUsersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUpdateManyWithoutClientNestedInput
  }

  export type VetxClientUncheckedUpdateWithoutUsersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUncheckedUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUncheckedUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUncheckedUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUncheckedUpdateManyWithoutClientNestedInput
  }

  export type VetxClientCreateWithoutDocumentRequirementsInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointCreateNestedManyWithoutClientInput
    users?: VetxUserCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierCreateNestedManyWithoutClientInput
  }

  export type VetxClientUncheckedCreateWithoutDocumentRequirementsInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointUncheckedCreateNestedManyWithoutClientInput
    users?: VetxUserUncheckedCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierUncheckedCreateNestedManyWithoutClientInput
  }

  export type VetxClientCreateOrConnectWithoutDocumentRequirementsInput = {
    where: VetxClientWhereUniqueInput
    create: XOR<VetxClientCreateWithoutDocumentRequirementsInput, VetxClientUncheckedCreateWithoutDocumentRequirementsInput>
  }

  export type DocumentRequirementTierLevelCreateWithoutRequirementInput = {
    id?: string
    level: $Enums.RequirementLevel
    tier: VerificationTierCreateNestedOneWithoutRequirementLevelsInput
  }

  export type DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput = {
    id?: string
    tierId: string
    level: $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelCreateOrConnectWithoutRequirementInput = {
    where: DocumentRequirementTierLevelWhereUniqueInput
    create: XOR<DocumentRequirementTierLevelCreateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput>
  }

  export type DocumentRequirementTierLevelCreateManyRequirementInputEnvelope = {
    data: DocumentRequirementTierLevelCreateManyRequirementInput | DocumentRequirementTierLevelCreateManyRequirementInput[]
    skipDuplicates?: boolean
  }

  export type VetxClientUpsertWithoutDocumentRequirementsInput = {
    update: XOR<VetxClientUpdateWithoutDocumentRequirementsInput, VetxClientUncheckedUpdateWithoutDocumentRequirementsInput>
    create: XOR<VetxClientCreateWithoutDocumentRequirementsInput, VetxClientUncheckedCreateWithoutDocumentRequirementsInput>
    where?: VetxClientWhereInput
  }

  export type VetxClientUpdateToOneWithWhereWithoutDocumentRequirementsInput = {
    where?: VetxClientWhereInput
    data: XOR<VetxClientUpdateWithoutDocumentRequirementsInput, VetxClientUncheckedUpdateWithoutDocumentRequirementsInput>
  }

  export type VetxClientUpdateWithoutDocumentRequirementsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUpdateManyWithoutClientNestedInput
    users?: VetxUserUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUpdateManyWithoutClientNestedInput
  }

  export type VetxClientUncheckedUpdateWithoutDocumentRequirementsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUncheckedUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUncheckedUpdateManyWithoutClientNestedInput
    users?: VetxUserUncheckedUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUncheckedUpdateManyWithoutClientNestedInput
  }

  export type DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutRequirementInput = {
    where: DocumentRequirementTierLevelWhereUniqueInput
    update: XOR<DocumentRequirementTierLevelUpdateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedUpdateWithoutRequirementInput>
    create: XOR<DocumentRequirementTierLevelCreateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedCreateWithoutRequirementInput>
  }

  export type DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutRequirementInput = {
    where: DocumentRequirementTierLevelWhereUniqueInput
    data: XOR<DocumentRequirementTierLevelUpdateWithoutRequirementInput, DocumentRequirementTierLevelUncheckedUpdateWithoutRequirementInput>
  }

  export type DocumentRequirementTierLevelUpdateManyWithWhereWithoutRequirementInput = {
    where: DocumentRequirementTierLevelScalarWhereInput
    data: XOR<DocumentRequirementTierLevelUpdateManyMutationInput, DocumentRequirementTierLevelUncheckedUpdateManyWithoutRequirementInput>
  }

  export type DocumentRequirementTierLevelScalarWhereInput = {
    AND?: DocumentRequirementTierLevelScalarWhereInput | DocumentRequirementTierLevelScalarWhereInput[]
    OR?: DocumentRequirementTierLevelScalarWhereInput[]
    NOT?: DocumentRequirementTierLevelScalarWhereInput | DocumentRequirementTierLevelScalarWhereInput[]
    id?: StringFilter<"DocumentRequirementTierLevel"> | string
    requirementId?: StringFilter<"DocumentRequirementTierLevel"> | string
    tierId?: StringFilter<"DocumentRequirementTierLevel"> | string
    level?: EnumRequirementLevelFilter<"DocumentRequirementTierLevel"> | $Enums.RequirementLevel
  }

  export type VetxClientCreateWithoutVerificationTiersInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementCreateNestedManyWithoutClientInput
    users?: VetxUserCreateNestedManyWithoutClientInput
  }

  export type VetxClientUncheckedCreateWithoutVerificationTiersInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutClientInput
    webhookEndpoints?: WebhookEndpointUncheckedCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementUncheckedCreateNestedManyWithoutClientInput
    users?: VetxUserUncheckedCreateNestedManyWithoutClientInput
  }

  export type VetxClientCreateOrConnectWithoutVerificationTiersInput = {
    where: VetxClientWhereUniqueInput
    create: XOR<VetxClientCreateWithoutVerificationTiersInput, VetxClientUncheckedCreateWithoutVerificationTiersInput>
  }

  export type DocumentRequirementTierLevelCreateWithoutTierInput = {
    id?: string
    level: $Enums.RequirementLevel
    requirement: DocumentRequirementCreateNestedOneWithoutTierLevelsInput
  }

  export type DocumentRequirementTierLevelUncheckedCreateWithoutTierInput = {
    id?: string
    requirementId: string
    level: $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelCreateOrConnectWithoutTierInput = {
    where: DocumentRequirementTierLevelWhereUniqueInput
    create: XOR<DocumentRequirementTierLevelCreateWithoutTierInput, DocumentRequirementTierLevelUncheckedCreateWithoutTierInput>
  }

  export type DocumentRequirementTierLevelCreateManyTierInputEnvelope = {
    data: DocumentRequirementTierLevelCreateManyTierInput | DocumentRequirementTierLevelCreateManyTierInput[]
    skipDuplicates?: boolean
  }

  export type KycCaseCreateWithoutTierInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutKycCasesInput
    webhookEvents?: KycWebhookEventCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUncheckedCreateWithoutTierInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEvents?: KycWebhookEventUncheckedCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentUncheckedCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionUncheckedCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseCreateOrConnectWithoutTierInput = {
    where: KycCaseWhereUniqueInput
    create: XOR<KycCaseCreateWithoutTierInput, KycCaseUncheckedCreateWithoutTierInput>
  }

  export type KycCaseCreateManyTierInputEnvelope = {
    data: KycCaseCreateManyTierInput | KycCaseCreateManyTierInput[]
    skipDuplicates?: boolean
  }

  export type VetxClientUpsertWithoutVerificationTiersInput = {
    update: XOR<VetxClientUpdateWithoutVerificationTiersInput, VetxClientUncheckedUpdateWithoutVerificationTiersInput>
    create: XOR<VetxClientCreateWithoutVerificationTiersInput, VetxClientUncheckedCreateWithoutVerificationTiersInput>
    where?: VetxClientWhereInput
  }

  export type VetxClientUpdateToOneWithWhereWithoutVerificationTiersInput = {
    where?: VetxClientWhereInput
    data: XOR<VetxClientUpdateWithoutVerificationTiersInput, VetxClientUncheckedUpdateWithoutVerificationTiersInput>
  }

  export type VetxClientUpdateWithoutVerificationTiersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUpdateManyWithoutClientNestedInput
    users?: VetxUserUpdateManyWithoutClientNestedInput
  }

  export type VetxClientUncheckedUpdateWithoutVerificationTiersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUncheckedUpdateManyWithoutClientNestedInput
    webhookEndpoints?: WebhookEndpointUncheckedUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUncheckedUpdateManyWithoutClientNestedInput
    users?: VetxUserUncheckedUpdateManyWithoutClientNestedInput
  }

  export type DocumentRequirementTierLevelUpsertWithWhereUniqueWithoutTierInput = {
    where: DocumentRequirementTierLevelWhereUniqueInput
    update: XOR<DocumentRequirementTierLevelUpdateWithoutTierInput, DocumentRequirementTierLevelUncheckedUpdateWithoutTierInput>
    create: XOR<DocumentRequirementTierLevelCreateWithoutTierInput, DocumentRequirementTierLevelUncheckedCreateWithoutTierInput>
  }

  export type DocumentRequirementTierLevelUpdateWithWhereUniqueWithoutTierInput = {
    where: DocumentRequirementTierLevelWhereUniqueInput
    data: XOR<DocumentRequirementTierLevelUpdateWithoutTierInput, DocumentRequirementTierLevelUncheckedUpdateWithoutTierInput>
  }

  export type DocumentRequirementTierLevelUpdateManyWithWhereWithoutTierInput = {
    where: DocumentRequirementTierLevelScalarWhereInput
    data: XOR<DocumentRequirementTierLevelUpdateManyMutationInput, DocumentRequirementTierLevelUncheckedUpdateManyWithoutTierInput>
  }

  export type KycCaseUpsertWithWhereUniqueWithoutTierInput = {
    where: KycCaseWhereUniqueInput
    update: XOR<KycCaseUpdateWithoutTierInput, KycCaseUncheckedUpdateWithoutTierInput>
    create: XOR<KycCaseCreateWithoutTierInput, KycCaseUncheckedCreateWithoutTierInput>
  }

  export type KycCaseUpdateWithWhereUniqueWithoutTierInput = {
    where: KycCaseWhereUniqueInput
    data: XOR<KycCaseUpdateWithoutTierInput, KycCaseUncheckedUpdateWithoutTierInput>
  }

  export type KycCaseUpdateManyWithWhereWithoutTierInput = {
    where: KycCaseScalarWhereInput
    data: XOR<KycCaseUpdateManyMutationInput, KycCaseUncheckedUpdateManyWithoutTierInput>
  }

  export type DocumentRequirementCreateWithoutTierLevelsInput = {
    id?: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
    client: VetxClientCreateNestedOneWithoutDocumentRequirementsInput
  }

  export type DocumentRequirementUncheckedCreateWithoutTierLevelsInput = {
    id?: string
    clientId: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
  }

  export type DocumentRequirementCreateOrConnectWithoutTierLevelsInput = {
    where: DocumentRequirementWhereUniqueInput
    create: XOR<DocumentRequirementCreateWithoutTierLevelsInput, DocumentRequirementUncheckedCreateWithoutTierLevelsInput>
  }

  export type VerificationTierCreateWithoutRequirementLevelsInput = {
    id?: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutVerificationTiersInput
    kycCases?: KycCaseCreateNestedManyWithoutTierInput
  }

  export type VerificationTierUncheckedCreateWithoutRequirementLevelsInput = {
    id?: string
    clientId: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutTierInput
  }

  export type VerificationTierCreateOrConnectWithoutRequirementLevelsInput = {
    where: VerificationTierWhereUniqueInput
    create: XOR<VerificationTierCreateWithoutRequirementLevelsInput, VerificationTierUncheckedCreateWithoutRequirementLevelsInput>
  }

  export type DocumentRequirementUpsertWithoutTierLevelsInput = {
    update: XOR<DocumentRequirementUpdateWithoutTierLevelsInput, DocumentRequirementUncheckedUpdateWithoutTierLevelsInput>
    create: XOR<DocumentRequirementCreateWithoutTierLevelsInput, DocumentRequirementUncheckedCreateWithoutTierLevelsInput>
    where?: DocumentRequirementWhereInput
  }

  export type DocumentRequirementUpdateToOneWithWhereWithoutTierLevelsInput = {
    where?: DocumentRequirementWhereInput
    data: XOR<DocumentRequirementUpdateWithoutTierLevelsInput, DocumentRequirementUncheckedUpdateWithoutTierLevelsInput>
  }

  export type DocumentRequirementUpdateWithoutTierLevelsInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutDocumentRequirementsNestedInput
  }

  export type DocumentRequirementUncheckedUpdateWithoutTierLevelsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VerificationTierUpsertWithoutRequirementLevelsInput = {
    update: XOR<VerificationTierUpdateWithoutRequirementLevelsInput, VerificationTierUncheckedUpdateWithoutRequirementLevelsInput>
    create: XOR<VerificationTierCreateWithoutRequirementLevelsInput, VerificationTierUncheckedCreateWithoutRequirementLevelsInput>
    where?: VerificationTierWhereInput
  }

  export type VerificationTierUpdateToOneWithWhereWithoutRequirementLevelsInput = {
    where?: VerificationTierWhereInput
    data: XOR<VerificationTierUpdateWithoutRequirementLevelsInput, VerificationTierUncheckedUpdateWithoutRequirementLevelsInput>
  }

  export type VerificationTierUpdateWithoutRequirementLevelsInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutVerificationTiersNestedInput
    kycCases?: KycCaseUpdateManyWithoutTierNestedInput
  }

  export type VerificationTierUncheckedUpdateWithoutRequirementLevelsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUncheckedUpdateManyWithoutTierNestedInput
  }

  export type VetxClientCreateWithoutWebhookEndpointsInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementCreateNestedManyWithoutClientInput
    users?: VetxUserCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierCreateNestedManyWithoutClientInput
  }

  export type VetxClientUncheckedCreateWithoutWebhookEndpointsInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    kycCases?: KycCaseUncheckedCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementUncheckedCreateNestedManyWithoutClientInput
    users?: VetxUserUncheckedCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierUncheckedCreateNestedManyWithoutClientInput
  }

  export type VetxClientCreateOrConnectWithoutWebhookEndpointsInput = {
    where: VetxClientWhereUniqueInput
    create: XOR<VetxClientCreateWithoutWebhookEndpointsInput, VetxClientUncheckedCreateWithoutWebhookEndpointsInput>
  }

  export type WebhookDeliveryCreateWithoutEndpointInput = {
    id?: string
    eventId: string
    eventType: string
    payload: JsonNullValueInput | InputJsonValue
    status?: $Enums.WebhookDeliveryStatus
    attempts?: number
    nextAttemptAt?: Date | string
    lastStatusCode?: number | null
    lastError?: string | null
    deliveredAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookDeliveryUncheckedCreateWithoutEndpointInput = {
    id?: string
    eventId: string
    eventType: string
    payload: JsonNullValueInput | InputJsonValue
    status?: $Enums.WebhookDeliveryStatus
    attempts?: number
    nextAttemptAt?: Date | string
    lastStatusCode?: number | null
    lastError?: string | null
    deliveredAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookDeliveryCreateOrConnectWithoutEndpointInput = {
    where: WebhookDeliveryWhereUniqueInput
    create: XOR<WebhookDeliveryCreateWithoutEndpointInput, WebhookDeliveryUncheckedCreateWithoutEndpointInput>
  }

  export type WebhookDeliveryCreateManyEndpointInputEnvelope = {
    data: WebhookDeliveryCreateManyEndpointInput | WebhookDeliveryCreateManyEndpointInput[]
    skipDuplicates?: boolean
  }

  export type VetxClientUpsertWithoutWebhookEndpointsInput = {
    update: XOR<VetxClientUpdateWithoutWebhookEndpointsInput, VetxClientUncheckedUpdateWithoutWebhookEndpointsInput>
    create: XOR<VetxClientCreateWithoutWebhookEndpointsInput, VetxClientUncheckedCreateWithoutWebhookEndpointsInput>
    where?: VetxClientWhereInput
  }

  export type VetxClientUpdateToOneWithWhereWithoutWebhookEndpointsInput = {
    where?: VetxClientWhereInput
    data: XOR<VetxClientUpdateWithoutWebhookEndpointsInput, VetxClientUncheckedUpdateWithoutWebhookEndpointsInput>
  }

  export type VetxClientUpdateWithoutWebhookEndpointsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUpdateManyWithoutClientNestedInput
    users?: VetxUserUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUpdateManyWithoutClientNestedInput
  }

  export type VetxClientUncheckedUpdateWithoutWebhookEndpointsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    kycCases?: KycCaseUncheckedUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUncheckedUpdateManyWithoutClientNestedInput
    users?: VetxUserUncheckedUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUncheckedUpdateManyWithoutClientNestedInput
  }

  export type WebhookDeliveryUpsertWithWhereUniqueWithoutEndpointInput = {
    where: WebhookDeliveryWhereUniqueInput
    update: XOR<WebhookDeliveryUpdateWithoutEndpointInput, WebhookDeliveryUncheckedUpdateWithoutEndpointInput>
    create: XOR<WebhookDeliveryCreateWithoutEndpointInput, WebhookDeliveryUncheckedCreateWithoutEndpointInput>
  }

  export type WebhookDeliveryUpdateWithWhereUniqueWithoutEndpointInput = {
    where: WebhookDeliveryWhereUniqueInput
    data: XOR<WebhookDeliveryUpdateWithoutEndpointInput, WebhookDeliveryUncheckedUpdateWithoutEndpointInput>
  }

  export type WebhookDeliveryUpdateManyWithWhereWithoutEndpointInput = {
    where: WebhookDeliveryScalarWhereInput
    data: XOR<WebhookDeliveryUpdateManyMutationInput, WebhookDeliveryUncheckedUpdateManyWithoutEndpointInput>
  }

  export type WebhookDeliveryScalarWhereInput = {
    AND?: WebhookDeliveryScalarWhereInput | WebhookDeliveryScalarWhereInput[]
    OR?: WebhookDeliveryScalarWhereInput[]
    NOT?: WebhookDeliveryScalarWhereInput | WebhookDeliveryScalarWhereInput[]
    id?: StringFilter<"WebhookDelivery"> | string
    endpointId?: StringFilter<"WebhookDelivery"> | string
    eventId?: StringFilter<"WebhookDelivery"> | string
    eventType?: StringFilter<"WebhookDelivery"> | string
    payload?: JsonFilter<"WebhookDelivery">
    status?: EnumWebhookDeliveryStatusFilter<"WebhookDelivery"> | $Enums.WebhookDeliveryStatus
    attempts?: IntFilter<"WebhookDelivery"> | number
    nextAttemptAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    lastStatusCode?: IntNullableFilter<"WebhookDelivery"> | number | null
    lastError?: StringNullableFilter<"WebhookDelivery"> | string | null
    deliveredAt?: DateTimeNullableFilter<"WebhookDelivery"> | Date | string | null
    createdAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
    updatedAt?: DateTimeFilter<"WebhookDelivery"> | Date | string
  }

  export type WebhookEndpointCreateWithoutDeliveriesInput = {
    id?: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutWebhookEndpointsInput
  }

  export type WebhookEndpointUncheckedCreateWithoutDeliveriesInput = {
    id?: string
    clientId: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookEndpointCreateOrConnectWithoutDeliveriesInput = {
    where: WebhookEndpointWhereUniqueInput
    create: XOR<WebhookEndpointCreateWithoutDeliveriesInput, WebhookEndpointUncheckedCreateWithoutDeliveriesInput>
  }

  export type WebhookEndpointUpsertWithoutDeliveriesInput = {
    update: XOR<WebhookEndpointUpdateWithoutDeliveriesInput, WebhookEndpointUncheckedUpdateWithoutDeliveriesInput>
    create: XOR<WebhookEndpointCreateWithoutDeliveriesInput, WebhookEndpointUncheckedCreateWithoutDeliveriesInput>
    where?: WebhookEndpointWhereInput
  }

  export type WebhookEndpointUpdateToOneWithWhereWithoutDeliveriesInput = {
    where?: WebhookEndpointWhereInput
    data: XOR<WebhookEndpointUpdateWithoutDeliveriesInput, WebhookEndpointUncheckedUpdateWithoutDeliveriesInput>
  }

  export type WebhookEndpointUpdateWithoutDeliveriesInput = {
    id?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutWebhookEndpointsNestedInput
  }

  export type WebhookEndpointUncheckedUpdateWithoutDeliveriesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxClientCreateWithoutKycCasesInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEndpoints?: WebhookEndpointCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementCreateNestedManyWithoutClientInput
    users?: VetxUserCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierCreateNestedManyWithoutClientInput
  }

  export type VetxClientUncheckedCreateWithoutKycCasesInput = {
    id?: string
    name: string
    type?: $Enums.VetxClientType
    keyHash: string
    keyPrefix: string
    isActive?: boolean
    lastUsedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEndpoints?: WebhookEndpointUncheckedCreateNestedManyWithoutClientInput
    documentRequirements?: DocumentRequirementUncheckedCreateNestedManyWithoutClientInput
    users?: VetxUserUncheckedCreateNestedManyWithoutClientInput
    verificationTiers?: VerificationTierUncheckedCreateNestedManyWithoutClientInput
  }

  export type VetxClientCreateOrConnectWithoutKycCasesInput = {
    where: VetxClientWhereUniqueInput
    create: XOR<VetxClientCreateWithoutKycCasesInput, VetxClientUncheckedCreateWithoutKycCasesInput>
  }

  export type VerificationTierCreateWithoutKycCasesInput = {
    id?: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutVerificationTiersInput
    requirementLevels?: DocumentRequirementTierLevelCreateNestedManyWithoutTierInput
  }

  export type VerificationTierUncheckedCreateWithoutKycCasesInput = {
    id?: string
    clientId: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    requirementLevels?: DocumentRequirementTierLevelUncheckedCreateNestedManyWithoutTierInput
  }

  export type VerificationTierCreateOrConnectWithoutKycCasesInput = {
    where: VerificationTierWhereUniqueInput
    create: XOR<VerificationTierCreateWithoutKycCasesInput, VerificationTierUncheckedCreateWithoutKycCasesInput>
  }

  export type KycWebhookEventCreateWithoutKycCaseInput = {
    id?: string
    provider: string
    payload: JsonNullValueInput | InputJsonValue
    receivedAt?: Date | string
  }

  export type KycWebhookEventUncheckedCreateWithoutKycCaseInput = {
    id?: string
    provider: string
    payload: JsonNullValueInput | InputJsonValue
    receivedAt?: Date | string
  }

  export type KycWebhookEventCreateOrConnectWithoutKycCaseInput = {
    where: KycWebhookEventWhereUniqueInput
    create: XOR<KycWebhookEventCreateWithoutKycCaseInput, KycWebhookEventUncheckedCreateWithoutKycCaseInput>
  }

  export type KycWebhookEventCreateManyKycCaseInputEnvelope = {
    data: KycWebhookEventCreateManyKycCaseInput | KycWebhookEventCreateManyKycCaseInput[]
    skipDuplicates?: boolean
  }

  export type KycCaseDocumentCreateWithoutKycCaseInput = {
    id?: string
    documentType: $Enums.KycDocumentType
    level?: $Enums.RequirementLevel
    label?: string | null
    status?: $Enums.DocumentStatus
    fileRef?: string | null
    notes?: string | null
    submittedAt?: Date | string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseDocumentUncheckedCreateWithoutKycCaseInput = {
    id?: string
    documentType: $Enums.KycDocumentType
    level?: $Enums.RequirementLevel
    label?: string | null
    status?: $Enums.DocumentStatus
    fileRef?: string | null
    notes?: string | null
    submittedAt?: Date | string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseDocumentCreateOrConnectWithoutKycCaseInput = {
    where: KycCaseDocumentWhereUniqueInput
    create: XOR<KycCaseDocumentCreateWithoutKycCaseInput, KycCaseDocumentUncheckedCreateWithoutKycCaseInput>
  }

  export type KycCaseDocumentCreateManyKycCaseInputEnvelope = {
    data: KycCaseDocumentCreateManyKycCaseInput | KycCaseDocumentCreateManyKycCaseInput[]
    skipDuplicates?: boolean
  }

  export type KycCaseDecisionCreateWithoutKycCaseInput = {
    id?: string
    decision: $Enums.KycDecisionStatus
    reason?: string | null
    actorType: $Enums.DecisionActorType
    actorId?: string | null
    tierId?: string | null
    riskScore?: number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type KycCaseDecisionUncheckedCreateWithoutKycCaseInput = {
    id?: string
    decision: $Enums.KycDecisionStatus
    reason?: string | null
    actorType: $Enums.DecisionActorType
    actorId?: string | null
    tierId?: string | null
    riskScore?: number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type KycCaseDecisionCreateOrConnectWithoutKycCaseInput = {
    where: KycCaseDecisionWhereUniqueInput
    create: XOR<KycCaseDecisionCreateWithoutKycCaseInput, KycCaseDecisionUncheckedCreateWithoutKycCaseInput>
  }

  export type KycCaseDecisionCreateManyKycCaseInputEnvelope = {
    data: KycCaseDecisionCreateManyKycCaseInput | KycCaseDecisionCreateManyKycCaseInput[]
    skipDuplicates?: boolean
  }

  export type VetxClientUpsertWithoutKycCasesInput = {
    update: XOR<VetxClientUpdateWithoutKycCasesInput, VetxClientUncheckedUpdateWithoutKycCasesInput>
    create: XOR<VetxClientCreateWithoutKycCasesInput, VetxClientUncheckedCreateWithoutKycCasesInput>
    where?: VetxClientWhereInput
  }

  export type VetxClientUpdateToOneWithWhereWithoutKycCasesInput = {
    where?: VetxClientWhereInput
    data: XOR<VetxClientUpdateWithoutKycCasesInput, VetxClientUncheckedUpdateWithoutKycCasesInput>
  }

  export type VetxClientUpdateWithoutKycCasesInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEndpoints?: WebhookEndpointUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUpdateManyWithoutClientNestedInput
    users?: VetxUserUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUpdateManyWithoutClientNestedInput
  }

  export type VetxClientUncheckedUpdateWithoutKycCasesInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    type?: EnumVetxClientTypeFieldUpdateOperationsInput | $Enums.VetxClientType
    keyHash?: StringFieldUpdateOperationsInput | string
    keyPrefix?: StringFieldUpdateOperationsInput | string
    isActive?: BoolFieldUpdateOperationsInput | boolean
    lastUsedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEndpoints?: WebhookEndpointUncheckedUpdateManyWithoutClientNestedInput
    documentRequirements?: DocumentRequirementUncheckedUpdateManyWithoutClientNestedInput
    users?: VetxUserUncheckedUpdateManyWithoutClientNestedInput
    verificationTiers?: VerificationTierUncheckedUpdateManyWithoutClientNestedInput
  }

  export type VerificationTierUpsertWithoutKycCasesInput = {
    update: XOR<VerificationTierUpdateWithoutKycCasesInput, VerificationTierUncheckedUpdateWithoutKycCasesInput>
    create: XOR<VerificationTierCreateWithoutKycCasesInput, VerificationTierUncheckedCreateWithoutKycCasesInput>
    where?: VerificationTierWhereInput
  }

  export type VerificationTierUpdateToOneWithWhereWithoutKycCasesInput = {
    where?: VerificationTierWhereInput
    data: XOR<VerificationTierUpdateWithoutKycCasesInput, VerificationTierUncheckedUpdateWithoutKycCasesInput>
  }

  export type VerificationTierUpdateWithoutKycCasesInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutVerificationTiersNestedInput
    requirementLevels?: DocumentRequirementTierLevelUpdateManyWithoutTierNestedInput
  }

  export type VerificationTierUncheckedUpdateWithoutKycCasesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    requirementLevels?: DocumentRequirementTierLevelUncheckedUpdateManyWithoutTierNestedInput
  }

  export type KycWebhookEventUpsertWithWhereUniqueWithoutKycCaseInput = {
    where: KycWebhookEventWhereUniqueInput
    update: XOR<KycWebhookEventUpdateWithoutKycCaseInput, KycWebhookEventUncheckedUpdateWithoutKycCaseInput>
    create: XOR<KycWebhookEventCreateWithoutKycCaseInput, KycWebhookEventUncheckedCreateWithoutKycCaseInput>
  }

  export type KycWebhookEventUpdateWithWhereUniqueWithoutKycCaseInput = {
    where: KycWebhookEventWhereUniqueInput
    data: XOR<KycWebhookEventUpdateWithoutKycCaseInput, KycWebhookEventUncheckedUpdateWithoutKycCaseInput>
  }

  export type KycWebhookEventUpdateManyWithWhereWithoutKycCaseInput = {
    where: KycWebhookEventScalarWhereInput
    data: XOR<KycWebhookEventUpdateManyMutationInput, KycWebhookEventUncheckedUpdateManyWithoutKycCaseInput>
  }

  export type KycWebhookEventScalarWhereInput = {
    AND?: KycWebhookEventScalarWhereInput | KycWebhookEventScalarWhereInput[]
    OR?: KycWebhookEventScalarWhereInput[]
    NOT?: KycWebhookEventScalarWhereInput | KycWebhookEventScalarWhereInput[]
    id?: StringFilter<"KycWebhookEvent"> | string
    kycCaseId?: StringFilter<"KycWebhookEvent"> | string
    provider?: StringFilter<"KycWebhookEvent"> | string
    payload?: JsonFilter<"KycWebhookEvent">
    receivedAt?: DateTimeFilter<"KycWebhookEvent"> | Date | string
  }

  export type KycCaseDocumentUpsertWithWhereUniqueWithoutKycCaseInput = {
    where: KycCaseDocumentWhereUniqueInput
    update: XOR<KycCaseDocumentUpdateWithoutKycCaseInput, KycCaseDocumentUncheckedUpdateWithoutKycCaseInput>
    create: XOR<KycCaseDocumentCreateWithoutKycCaseInput, KycCaseDocumentUncheckedCreateWithoutKycCaseInput>
  }

  export type KycCaseDocumentUpdateWithWhereUniqueWithoutKycCaseInput = {
    where: KycCaseDocumentWhereUniqueInput
    data: XOR<KycCaseDocumentUpdateWithoutKycCaseInput, KycCaseDocumentUncheckedUpdateWithoutKycCaseInput>
  }

  export type KycCaseDocumentUpdateManyWithWhereWithoutKycCaseInput = {
    where: KycCaseDocumentScalarWhereInput
    data: XOR<KycCaseDocumentUpdateManyMutationInput, KycCaseDocumentUncheckedUpdateManyWithoutKycCaseInput>
  }

  export type KycCaseDocumentScalarWhereInput = {
    AND?: KycCaseDocumentScalarWhereInput | KycCaseDocumentScalarWhereInput[]
    OR?: KycCaseDocumentScalarWhereInput[]
    NOT?: KycCaseDocumentScalarWhereInput | KycCaseDocumentScalarWhereInput[]
    id?: StringFilter<"KycCaseDocument"> | string
    kycCaseId?: StringFilter<"KycCaseDocument"> | string
    documentType?: EnumKycDocumentTypeFilter<"KycCaseDocument"> | $Enums.KycDocumentType
    level?: EnumRequirementLevelFilter<"KycCaseDocument"> | $Enums.RequirementLevel
    label?: StringNullableFilter<"KycCaseDocument"> | string | null
    status?: EnumDocumentStatusFilter<"KycCaseDocument"> | $Enums.DocumentStatus
    fileRef?: StringNullableFilter<"KycCaseDocument"> | string | null
    notes?: StringNullableFilter<"KycCaseDocument"> | string | null
    submittedAt?: DateTimeNullableFilter<"KycCaseDocument"> | Date | string | null
    reviewedAt?: DateTimeNullableFilter<"KycCaseDocument"> | Date | string | null
    createdAt?: DateTimeFilter<"KycCaseDocument"> | Date | string
    updatedAt?: DateTimeFilter<"KycCaseDocument"> | Date | string
  }

  export type KycCaseDecisionUpsertWithWhereUniqueWithoutKycCaseInput = {
    where: KycCaseDecisionWhereUniqueInput
    update: XOR<KycCaseDecisionUpdateWithoutKycCaseInput, KycCaseDecisionUncheckedUpdateWithoutKycCaseInput>
    create: XOR<KycCaseDecisionCreateWithoutKycCaseInput, KycCaseDecisionUncheckedCreateWithoutKycCaseInput>
  }

  export type KycCaseDecisionUpdateWithWhereUniqueWithoutKycCaseInput = {
    where: KycCaseDecisionWhereUniqueInput
    data: XOR<KycCaseDecisionUpdateWithoutKycCaseInput, KycCaseDecisionUncheckedUpdateWithoutKycCaseInput>
  }

  export type KycCaseDecisionUpdateManyWithWhereWithoutKycCaseInput = {
    where: KycCaseDecisionScalarWhereInput
    data: XOR<KycCaseDecisionUpdateManyMutationInput, KycCaseDecisionUncheckedUpdateManyWithoutKycCaseInput>
  }

  export type KycCaseDecisionScalarWhereInput = {
    AND?: KycCaseDecisionScalarWhereInput | KycCaseDecisionScalarWhereInput[]
    OR?: KycCaseDecisionScalarWhereInput[]
    NOT?: KycCaseDecisionScalarWhereInput | KycCaseDecisionScalarWhereInput[]
    id?: StringFilter<"KycCaseDecision"> | string
    kycCaseId?: StringFilter<"KycCaseDecision"> | string
    decision?: EnumKycDecisionStatusFilter<"KycCaseDecision"> | $Enums.KycDecisionStatus
    reason?: StringNullableFilter<"KycCaseDecision"> | string | null
    actorType?: EnumDecisionActorTypeFilter<"KycCaseDecision"> | $Enums.DecisionActorType
    actorId?: StringNullableFilter<"KycCaseDecision"> | string | null
    tierId?: StringNullableFilter<"KycCaseDecision"> | string | null
    riskScore?: FloatNullableFilter<"KycCaseDecision"> | number | null
    outstanding?: JsonNullableFilter<"KycCaseDecision">
    createdAt?: DateTimeFilter<"KycCaseDecision"> | Date | string
  }

  export type KycCaseCreateWithoutWebhookEventsInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutKycCasesInput
    tier?: VerificationTierCreateNestedOneWithoutKycCasesInput
    documents?: KycCaseDocumentCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUncheckedCreateWithoutWebhookEventsInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    documents?: KycCaseDocumentUncheckedCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionUncheckedCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseCreateOrConnectWithoutWebhookEventsInput = {
    where: KycCaseWhereUniqueInput
    create: XOR<KycCaseCreateWithoutWebhookEventsInput, KycCaseUncheckedCreateWithoutWebhookEventsInput>
  }

  export type KycCaseUpsertWithoutWebhookEventsInput = {
    update: XOR<KycCaseUpdateWithoutWebhookEventsInput, KycCaseUncheckedUpdateWithoutWebhookEventsInput>
    create: XOR<KycCaseCreateWithoutWebhookEventsInput, KycCaseUncheckedCreateWithoutWebhookEventsInput>
    where?: KycCaseWhereInput
  }

  export type KycCaseUpdateToOneWithWhereWithoutWebhookEventsInput = {
    where?: KycCaseWhereInput
    data: XOR<KycCaseUpdateWithoutWebhookEventsInput, KycCaseUncheckedUpdateWithoutWebhookEventsInput>
  }

  export type KycCaseUpdateWithoutWebhookEventsInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutKycCasesNestedInput
    tier?: VerificationTierUpdateOneWithoutKycCasesNestedInput
    documents?: KycCaseDocumentUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateWithoutWebhookEventsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    documents?: KycCaseDocumentUncheckedUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUncheckedUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseCreateWithoutDocumentsInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutKycCasesInput
    tier?: VerificationTierCreateNestedOneWithoutKycCasesInput
    webhookEvents?: KycWebhookEventCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUncheckedCreateWithoutDocumentsInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEvents?: KycWebhookEventUncheckedCreateNestedManyWithoutKycCaseInput
    decisions?: KycCaseDecisionUncheckedCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseCreateOrConnectWithoutDocumentsInput = {
    where: KycCaseWhereUniqueInput
    create: XOR<KycCaseCreateWithoutDocumentsInput, KycCaseUncheckedCreateWithoutDocumentsInput>
  }

  export type KycCaseUpsertWithoutDocumentsInput = {
    update: XOR<KycCaseUpdateWithoutDocumentsInput, KycCaseUncheckedUpdateWithoutDocumentsInput>
    create: XOR<KycCaseCreateWithoutDocumentsInput, KycCaseUncheckedCreateWithoutDocumentsInput>
    where?: KycCaseWhereInput
  }

  export type KycCaseUpdateToOneWithWhereWithoutDocumentsInput = {
    where?: KycCaseWhereInput
    data: XOR<KycCaseUpdateWithoutDocumentsInput, KycCaseUncheckedUpdateWithoutDocumentsInput>
  }

  export type KycCaseUpdateWithoutDocumentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutKycCasesNestedInput
    tier?: VerificationTierUpdateOneWithoutKycCasesNestedInput
    webhookEvents?: KycWebhookEventUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateWithoutDocumentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEvents?: KycWebhookEventUncheckedUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUncheckedUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseCreateWithoutDecisionsInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    client: VetxClientCreateNestedOneWithoutKycCasesInput
    tier?: VerificationTierCreateNestedOneWithoutKycCasesInput
    webhookEvents?: KycWebhookEventCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseUncheckedCreateWithoutDecisionsInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    webhookEvents?: KycWebhookEventUncheckedCreateNestedManyWithoutKycCaseInput
    documents?: KycCaseDocumentUncheckedCreateNestedManyWithoutKycCaseInput
  }

  export type KycCaseCreateOrConnectWithoutDecisionsInput = {
    where: KycCaseWhereUniqueInput
    create: XOR<KycCaseCreateWithoutDecisionsInput, KycCaseUncheckedCreateWithoutDecisionsInput>
  }

  export type KycCaseUpsertWithoutDecisionsInput = {
    update: XOR<KycCaseUpdateWithoutDecisionsInput, KycCaseUncheckedUpdateWithoutDecisionsInput>
    create: XOR<KycCaseCreateWithoutDecisionsInput, KycCaseUncheckedCreateWithoutDecisionsInput>
    where?: KycCaseWhereInput
  }

  export type KycCaseUpdateToOneWithWhereWithoutDecisionsInput = {
    where?: KycCaseWhereInput
    data: XOR<KycCaseUpdateWithoutDecisionsInput, KycCaseUncheckedUpdateWithoutDecisionsInput>
  }

  export type KycCaseUpdateWithoutDecisionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutKycCasesNestedInput
    tier?: VerificationTierUpdateOneWithoutKycCasesNestedInput
    webhookEvents?: KycWebhookEventUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateWithoutDecisionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEvents?: KycWebhookEventUncheckedUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUncheckedUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseCreateManyClientInput = {
    id?: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    tierId?: string | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookEndpointCreateManyClientInput = {
    id?: string
    url: string
    secret: string
    description?: string | null
    events?: WebhookEndpointCreateeventsInput | string[]
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type DocumentRequirementCreateManyClientInput = {
    id?: string
    entityType: $Enums.KybEntityType
    documentType: $Enums.KycDocumentType
    label: string
    description?: string | null
    level?: $Enums.RequirementLevel
    createdAt?: Date | string
  }

  export type VetxUserCreateManyClientInput = {
    id?: string
    email: string
    name: string
    role?: $Enums.VetxUserRole
    status?: $Enums.VetxUserStatus
    inviteTokenHash?: string | null
    inviteExpiresAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type VerificationTierCreateManyClientInput = {
    id?: string
    code: string
    name: string
    rank: number
    description?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    tier?: VerificationTierUpdateOneWithoutKycCasesNestedInput
    webhookEvents?: KycWebhookEventUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEvents?: KycWebhookEventUncheckedUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUncheckedUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUncheckedUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateManyWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookEndpointUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    deliveries?: WebhookDeliveryUpdateManyWithoutEndpointNestedInput
  }

  export type WebhookEndpointUncheckedUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    deliveries?: WebhookDeliveryUncheckedUpdateManyWithoutEndpointNestedInput
  }

  export type WebhookEndpointUncheckedUpdateManyWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    url?: StringFieldUpdateOperationsInput | string
    secret?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    events?: WebhookEndpointUpdateeventsInput | string[]
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DocumentRequirementUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    tierLevels?: DocumentRequirementTierLevelUpdateManyWithoutRequirementNestedInput
  }

  export type DocumentRequirementUncheckedUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    tierLevels?: DocumentRequirementTierLevelUncheckedUpdateManyWithoutRequirementNestedInput
  }

  export type DocumentRequirementUncheckedUpdateManyWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityType?: EnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    label?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxUserUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxUserUncheckedUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VetxUserUncheckedUpdateManyWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: EnumVetxUserRoleFieldUpdateOperationsInput | $Enums.VetxUserRole
    status?: EnumVetxUserStatusFieldUpdateOperationsInput | $Enums.VetxUserStatus
    inviteTokenHash?: NullableStringFieldUpdateOperationsInput | string | null
    inviteExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type VerificationTierUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    requirementLevels?: DocumentRequirementTierLevelUpdateManyWithoutTierNestedInput
    kycCases?: KycCaseUpdateManyWithoutTierNestedInput
  }

  export type VerificationTierUncheckedUpdateWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    requirementLevels?: DocumentRequirementTierLevelUncheckedUpdateManyWithoutTierNestedInput
    kycCases?: KycCaseUncheckedUpdateManyWithoutTierNestedInput
  }

  export type VerificationTierUncheckedUpdateManyWithoutClientInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rank?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DocumentRequirementTierLevelCreateManyRequirementInput = {
    id?: string
    tierId: string
    level: $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelUpdateWithoutRequirementInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    tier?: VerificationTierUpdateOneRequiredWithoutRequirementLevelsNestedInput
  }

  export type DocumentRequirementTierLevelUncheckedUpdateWithoutRequirementInput = {
    id?: StringFieldUpdateOperationsInput | string
    tierId?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelUncheckedUpdateManyWithoutRequirementInput = {
    id?: StringFieldUpdateOperationsInput | string
    tierId?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelCreateManyTierInput = {
    id?: string
    requirementId: string
    level: $Enums.RequirementLevel
  }

  export type KycCaseCreateManyTierInput = {
    id?: string
    clientId: string
    externalRef?: string | null
    subjectType: $Enums.KycSubjectType
    kybEntityType?: $Enums.KybEntityType | null
    verificationType: $Enums.KycVerificationType
    provider?: string
    status?: $Enums.KycCaseStatus
    decisionStatus?: $Enums.KycDecisionStatus
    subject: JsonNullValueInput | InputJsonValue
    providerEntityId?: string | null
    providerWorkflowRuntimeId?: string | null
    correlationId?: string | null
    collectionFlowUrl?: string | null
    riskScore?: number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type DocumentRequirementTierLevelUpdateWithoutTierInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    requirement?: DocumentRequirementUpdateOneRequiredWithoutTierLevelsNestedInput
  }

  export type DocumentRequirementTierLevelUncheckedUpdateWithoutTierInput = {
    id?: StringFieldUpdateOperationsInput | string
    requirementId?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type DocumentRequirementTierLevelUncheckedUpdateManyWithoutTierInput = {
    id?: StringFieldUpdateOperationsInput | string
    requirementId?: StringFieldUpdateOperationsInput | string
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
  }

  export type KycCaseUpdateWithoutTierInput = {
    id?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    client?: VetxClientUpdateOneRequiredWithoutKycCasesNestedInput
    webhookEvents?: KycWebhookEventUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateWithoutTierInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    webhookEvents?: KycWebhookEventUncheckedUpdateManyWithoutKycCaseNestedInput
    documents?: KycCaseDocumentUncheckedUpdateManyWithoutKycCaseNestedInput
    decisions?: KycCaseDecisionUncheckedUpdateManyWithoutKycCaseNestedInput
  }

  export type KycCaseUncheckedUpdateManyWithoutTierInput = {
    id?: StringFieldUpdateOperationsInput | string
    clientId?: StringFieldUpdateOperationsInput | string
    externalRef?: NullableStringFieldUpdateOperationsInput | string | null
    subjectType?: EnumKycSubjectTypeFieldUpdateOperationsInput | $Enums.KycSubjectType
    kybEntityType?: NullableEnumKybEntityTypeFieldUpdateOperationsInput | $Enums.KybEntityType | null
    verificationType?: EnumKycVerificationTypeFieldUpdateOperationsInput | $Enums.KycVerificationType
    provider?: StringFieldUpdateOperationsInput | string
    status?: EnumKycCaseStatusFieldUpdateOperationsInput | $Enums.KycCaseStatus
    decisionStatus?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    subject?: JsonNullValueInput | InputJsonValue
    providerEntityId?: NullableStringFieldUpdateOperationsInput | string | null
    providerWorkflowRuntimeId?: NullableStringFieldUpdateOperationsInput | string | null
    correlationId?: NullableStringFieldUpdateOperationsInput | string | null
    collectionFlowUrl?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    riskLabels?: NullableJsonNullValueInput | InputJsonValue
    decisionPayload?: NullableJsonNullValueInput | InputJsonValue
    metadata?: NullableJsonNullValueInput | InputJsonValue
    lastWebhookAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookDeliveryCreateManyEndpointInput = {
    id?: string
    eventId: string
    eventType: string
    payload: JsonNullValueInput | InputJsonValue
    status?: $Enums.WebhookDeliveryStatus
    attempts?: number
    nextAttemptAt?: Date | string
    lastStatusCode?: number | null
    lastError?: string | null
    deliveredAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WebhookDeliveryUpdateWithoutEndpointInput = {
    id?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookDeliveryUncheckedUpdateWithoutEndpointInput = {
    id?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WebhookDeliveryUncheckedUpdateManyWithoutEndpointInput = {
    id?: StringFieldUpdateOperationsInput | string
    eventId?: StringFieldUpdateOperationsInput | string
    eventType?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    status?: EnumWebhookDeliveryStatusFieldUpdateOperationsInput | $Enums.WebhookDeliveryStatus
    attempts?: IntFieldUpdateOperationsInput | number
    nextAttemptAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastStatusCode?: NullableIntFieldUpdateOperationsInput | number | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    deliveredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycWebhookEventCreateManyKycCaseInput = {
    id?: string
    provider: string
    payload: JsonNullValueInput | InputJsonValue
    receivedAt?: Date | string
  }

  export type KycCaseDocumentCreateManyKycCaseInput = {
    id?: string
    documentType: $Enums.KycDocumentType
    level?: $Enums.RequirementLevel
    label?: string | null
    status?: $Enums.DocumentStatus
    fileRef?: string | null
    notes?: string | null
    submittedAt?: Date | string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type KycCaseDecisionCreateManyKycCaseInput = {
    id?: string
    decision: $Enums.KycDecisionStatus
    reason?: string | null
    actorType: $Enums.DecisionActorType
    actorId?: string | null
    tierId?: string | null
    riskScore?: number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type KycWebhookEventUpdateWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycWebhookEventUncheckedUpdateWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycWebhookEventUncheckedUpdateManyWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    receivedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDocumentUpdateWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDocumentUncheckedUpdateWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDocumentUncheckedUpdateManyWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    documentType?: EnumKycDocumentTypeFieldUpdateOperationsInput | $Enums.KycDocumentType
    level?: EnumRequirementLevelFieldUpdateOperationsInput | $Enums.RequirementLevel
    label?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumDocumentStatusFieldUpdateOperationsInput | $Enums.DocumentStatus
    fileRef?: NullableStringFieldUpdateOperationsInput | string | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDecisionUpdateWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDecisionUncheckedUpdateWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type KycCaseDecisionUncheckedUpdateManyWithoutKycCaseInput = {
    id?: StringFieldUpdateOperationsInput | string
    decision?: EnumKycDecisionStatusFieldUpdateOperationsInput | $Enums.KycDecisionStatus
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    actorType?: EnumDecisionActorTypeFieldUpdateOperationsInput | $Enums.DecisionActorType
    actorId?: NullableStringFieldUpdateOperationsInput | string | null
    tierId?: NullableStringFieldUpdateOperationsInput | string | null
    riskScore?: NullableFloatFieldUpdateOperationsInput | number | null
    outstanding?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Aliases for legacy arg types
   */
    /**
     * @deprecated Use VetxClientCountOutputTypeDefaultArgs instead
     */
    export type VetxClientCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = VetxClientCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use DocumentRequirementCountOutputTypeDefaultArgs instead
     */
    export type DocumentRequirementCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = DocumentRequirementCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use VerificationTierCountOutputTypeDefaultArgs instead
     */
    export type VerificationTierCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = VerificationTierCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use WebhookEndpointCountOutputTypeDefaultArgs instead
     */
    export type WebhookEndpointCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = WebhookEndpointCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use KycCaseCountOutputTypeDefaultArgs instead
     */
    export type KycCaseCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = KycCaseCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use VetxClientDefaultArgs instead
     */
    export type VetxClientArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = VetxClientDefaultArgs<ExtArgs>
    /**
     * @deprecated Use VetxSystemUserDefaultArgs instead
     */
    export type VetxSystemUserArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = VetxSystemUserDefaultArgs<ExtArgs>
    /**
     * @deprecated Use VetxUserDefaultArgs instead
     */
    export type VetxUserArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = VetxUserDefaultArgs<ExtArgs>
    /**
     * @deprecated Use DocumentRequirementDefaultArgs instead
     */
    export type DocumentRequirementArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = DocumentRequirementDefaultArgs<ExtArgs>
    /**
     * @deprecated Use VerificationTierDefaultArgs instead
     */
    export type VerificationTierArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = VerificationTierDefaultArgs<ExtArgs>
    /**
     * @deprecated Use DocumentRequirementTierLevelDefaultArgs instead
     */
    export type DocumentRequirementTierLevelArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = DocumentRequirementTierLevelDefaultArgs<ExtArgs>
    /**
     * @deprecated Use WebhookEndpointDefaultArgs instead
     */
    export type WebhookEndpointArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = WebhookEndpointDefaultArgs<ExtArgs>
    /**
     * @deprecated Use WebhookDeliveryDefaultArgs instead
     */
    export type WebhookDeliveryArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = WebhookDeliveryDefaultArgs<ExtArgs>
    /**
     * @deprecated Use KycCaseDefaultArgs instead
     */
    export type KycCaseArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = KycCaseDefaultArgs<ExtArgs>
    /**
     * @deprecated Use KycWebhookEventDefaultArgs instead
     */
    export type KycWebhookEventArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = KycWebhookEventDefaultArgs<ExtArgs>
    /**
     * @deprecated Use KycCaseDocumentDefaultArgs instead
     */
    export type KycCaseDocumentArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = KycCaseDocumentDefaultArgs<ExtArgs>
    /**
     * @deprecated Use KycCaseDecisionDefaultArgs instead
     */
    export type KycCaseDecisionArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = KycCaseDecisionDefaultArgs<ExtArgs>

  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}