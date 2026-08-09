CREATE TABLE `User` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `passwordHash` VARCHAR(255) NOT NULL,
  `status` ENUM('ACTIVE','INACTIVE','BLOCKED') NOT NULL DEFAULT 'ACTIVE',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `User_email_key` (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Role` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `Role_name_key` (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `UserRole` (
  `userId` BIGINT NOT NULL,
  `roleId` BIGINT NOT NULL,
  `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`userId`, `roleId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Service` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(80) NOT NULL,
  `protocol` VARCHAR(10) NOT NULL DEFAULT 'http',
  `host` VARCHAR(255) NOT NULL,
  `port` INTEGER NOT NULL,
  `basePath` VARCHAR(255) NOT NULL DEFAULT '/',
  `healthcheckPath` VARCHAR(255) NULL DEFAULT '/health',
  `timeoutMs` INTEGER NOT NULL DEFAULT 10000,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `requiresAuth` BOOLEAN NOT NULL DEFAULT true,
  `notes` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `Service_slug_key` (`slug`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `ServiceRoute` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `serviceId` BIGINT NOT NULL,
  `method` VARCHAR(10) NOT NULL,
  `publicPathPrefix` VARCHAR(255) NOT NULL,
  `targetPathPrefix` VARCHAR(255) NOT NULL,
  `requiresAuth` BOOLEAN NOT NULL DEFAULT true,
  `requiredRole` VARCHAR(50) NULL,
  `rateLimitPerMin` INTEGER NULL,
  `stripPrefix` BOOLEAN NOT NULL DEFAULT true,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `ServiceRoute_serviceId_method_publicPathPrefix_idx` (`serviceId`, `method`, `publicPathPrefix`),
  UNIQUE INDEX `ServiceRoute_serviceId_method_publicPathPrefix_key` (`serviceId`, `method`, `publicPathPrefix`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `ApiClient` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `apiKeyHash` VARCHAR(255) NOT NULL,
  `apiSecretHash` VARCHAR(255) NULL,
  `status` ENUM('ACTIVE','INACTIVE','REVOKED') NOT NULL DEFAULT 'ACTIVE',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `ApiClient_apiKeyHash_key` (`apiKeyHash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `ApiClientRoutePermission` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `clientId` BIGINT NOT NULL,
  `routeId` BIGINT NOT NULL,
  `canInvoke` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `ApiClientRoutePermission_clientId_routeId_key` (`clientId`, `routeId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RefreshToken` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `userId` BIGINT NOT NULL,
  `tokenHash` VARCHAR(255) NOT NULL,
  `expiresAt` DATETIME(3) NOT NULL,
  `revokedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `RefreshToken_tokenHash_key` (`tokenHash`),
  INDEX `RefreshToken_userId_idx` (`userId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `AuditLog` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `requestId` VARCHAR(64) NOT NULL,
  `actorType` ENUM('USER','CLIENT','ANONYMOUS') NOT NULL,
  `actorId` BIGINT NULL,
  `method` VARCHAR(10) NOT NULL,
  `path` VARCHAR(255) NOT NULL,
  `targetService` VARCHAR(120) NULL,
  `statusCode` INTEGER NOT NULL,
  `ipAddress` VARCHAR(64) NULL,
  `userAgent` VARCHAR(255) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `AuditLog_requestId_idx` (`requestId`),
  INDEX `AuditLog_createdAt_idx` (`createdAt`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `UserRole`
  ADD CONSTRAINT `UserRole_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `UserRole_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `ServiceRoute`
  ADD CONSTRAINT `ServiceRoute_serviceId_fkey` FOREIGN KEY (`serviceId`) REFERENCES `Service`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `ApiClientRoutePermission`
  ADD CONSTRAINT `ApiClientRoutePermission_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `ApiClient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `ApiClientRoutePermission_routeId_fkey` FOREIGN KEY (`routeId`) REFERENCES `ServiceRoute`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `RefreshToken`
  ADD CONSTRAINT `RefreshToken_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
