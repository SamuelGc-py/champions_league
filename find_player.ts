import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const jugador = await prisma.jugador.findFirst({ where: { nombre: { contains: 'Guzmán', mode: 'insensitive' } } });
  console.log(jugador);
}
main().catch(console.error).finally(() => prisma.$disconnect());
