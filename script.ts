import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const partidos = await prisma.partido.findMany({
    where: { jornada: 4 },
    include: { equipo_local: true, equipo_visitante: true }
  });
  console.log(JSON.stringify(partidos, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
