import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const partidosJ4 = await prisma.partido.findMany({
    where: { jornada: 4 },
    include: {
      resultado_oficial: {
        include: { goleadores: true }
      },
      predicciones: {
        include: { usuario: true }
      },
      equipo_local: true,
      equipo_visitante: true
    }
  });

  const usuariosPuntos: Record<string, number> = {};

  for (const partido of partidosJ4) {
    let golesLocalReal: number | null = null;
    let golesVisitanteReal: number | null = null;
    let goleadoresReales: number[] = [];
    let hasResult = false;

    if (partido.resultado_oficial) {
      golesLocalReal = partido.resultado_oficial.goles_local_real;
      golesVisitanteReal = partido.resultado_oficial.goles_visitante_real;
      goleadoresReales = partido.resultado_oficial.goleadores.map(g => g.jugador_id).filter(id => id !== null) as number[];
      hasResult = true;
    } else if (partido.id === 55) { // América vs Nacional
      golesLocalReal = 1;
      golesVisitanteReal = 0;
      goleadoresReales = [850]; // Yeison Guzmán
      hasResult = true;
    }

    if (!hasResult || golesLocalReal === null || golesVisitanteReal === null) continue;

    const realWinner = golesLocalReal > golesVisitanteReal ? 'local' : golesVisitanteReal > golesLocalReal ? 'visitante' : 'empate';

    for (const pred of partido.predicciones) {
      const nombreUsuario = pred.usuario.nombre_completo;
      if (!usuariosPuntos[nombreUsuario]) usuariosPuntos[nombreUsuario] = 0;

      const pLocal = pred.goles_local_predicho;
      const pVisitante = pred.goles_visitante_predicho;
      const predWinner = pLocal > pVisitante ? 'local' : pVisitante > pLocal ? 'visitante' : 'empate';

      if (predWinner === realWinner) {
        usuariosPuntos[nombreUsuario] += 3;
      }

      if (pLocal === golesLocalReal && pVisitante === golesVisitanteReal) {
        usuariosPuntos[nombreUsuario] += 5;
      }

      if (pred.jugador_goleador_predicho_id && goleadoresReales.includes(pred.jugador_goleador_predicho_id)) {
        usuariosPuntos[nombreUsuario] += 2;
      }
    }
  }

  // Formatting as a markdown table
  console.log("| Participante | Puntos Obtenidos (Fecha 4) |");
  console.log("|--------------|----------------------------|");
  const ranking = Object.entries(usuariosPuntos)
    .sort((a, b) => b[1] - a[1])
    .map(([nombre, puntos]) => `| ${nombre} | ${puntos} |`);
  console.log(ranking.join('\n'));
}

main().catch(console.error).finally(() => {
  prisma.$disconnect();
});
