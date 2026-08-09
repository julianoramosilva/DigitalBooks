import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@titansperdidos.com.br';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'TroqueAgora123!';

  const [adminRole, operatorRole, consumerRole] = await Promise.all([
    prisma.role.upsert({ where: { name: 'admin' }, update: {}, create: { name: 'admin' } }),
    prisma.role.upsert({ where: { name: 'operator' }, update: {}, create: { name: 'operator' } }),
    prisma.role.upsert({ where: { name: 'consumer' }, update: {}, create: { name: 'consumer' } })
  ]);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Administrator',
      passwordHash: await hashPassword(adminPassword),
      status: 'ACTIVE'
    },
    create: {
      name: 'Administrator',
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      status: 'ACTIVE'
    }
  });

  await Promise.all([
    prisma.userRole.upsert({
      where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
      update: {},
      create: { userId: admin.id, roleId: adminRole.id }
    }),
    prisma.userRole.upsert({
      where: { userId_roleId: { userId: admin.id, roleId: consumerRole.id } },
      update: {},
      create: { userId: admin.id, roleId: consumerRole.id }
    })
  ]);

  const storyService = await prisma.service.upsert({
    where: { slug: 'story' },
    update: {},
    create: {
      name: 'Story Service',
      slug: 'story',
      protocol: 'http',
      host: '127.0.0.1',
      port: 4101,
      basePath: '/',
      healthcheckPath: '/health',
      timeoutMs: 10000,
      requiresAuth: true,
      notes: 'Serviço de storytelling'
    }
  });

  await prisma.serviceRoute.upsert({
    where: {
      serviceId_method_publicPathPrefix: {
        serviceId: storyService.id,
        method: 'ALL',
        publicPathPrefix: '/'
      }
    },
    update: {
      targetPathPrefix: '/',
      requiresAuth: true,
      requiredRole: 'consumer',
      stripPrefix: true,
      isActive: true
    },
    create: {
      serviceId: storyService.id,
      method: 'ALL',
      publicPathPrefix: '/',
      targetPathPrefix: '/',
      requiresAuth: true,
      requiredRole: 'consumer',
      stripPrefix: true,
      isActive: true
    }
  });

  console.log({
    seeded: true,
    roles: [adminRole.name, operatorRole.name, consumerRole.name],
    adminEmail
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
