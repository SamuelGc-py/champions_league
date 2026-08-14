import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const puntajes = await prisma.puntaje.findMany({
    where: { partido: { jornada: 4 } }
  });
  console.log('Puntajes J4 in DB:', puntajes.length);
}
main().catch(console.error).finally(() => { prisma.$disconnect() });
