import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const usuarios = await prisma.usuario.findMany({
    where: { rol_id: 1 }, // asumiendo que 1 es participante, si no no importa
    include: {
      puntajes: true,
      predicciones_partido: {
        where: { partido_id: 55 } // América vs Nacional
      }
    }
  });

  const usuariosPuntos: Record<string, { total: number, j4_extra: number }> = {};

  for (const usuario of usuarios) {
    let totalPuntos = usuario.puntajes.reduce((acc, p) => acc + p.puntos_obtenidos, 0);
    let j4_extra = 0;

    // Calcular puntos extras para América vs Nacional (ID 55)
    // Resultado real: América 1 - 0 Nacional (Goleador: Yeison Guzmán, ID: 850)
    const golesLocalReal = 1;
    const golesVisitanteReal = 0;
    const realWinner = 'local';
    const goleadoresReales = [850];

    for (const pred of usuario.predicciones_partido) {
      const pLocal = pred.goles_local_predicho;
      const pVisitante = pred.goles_visitante_predicho;
      const predWinner = pLocal > pVisitante ? 'local' : pVisitante > pLocal ? 'visitante' : 'empate';

      if (predWinner === realWinner) {
        j4_extra += 3;
      }
      if (pLocal === golesLocalReal && pVisitante === golesVisitanteReal) {
        j4_extra += 5;
      }
      if (pred.jugador_goleador_predicho_id && goleadoresReales.includes(pred.jugador_goleador_predicho_id)) {
        j4_extra += 2;
      }
    }

    usuariosPuntos[usuario.nombre_completo] = {
      total: totalPuntos + j4_extra,
      j4_extra
    };
  }

  // Formatting as a markdown table
  console.log("| Participante | Puntos Totales Acumulados | (Incluye sumatoria extra Amé vs Nal) |");
  console.log("|--------------|---------------------------|--------------------------------------|");
  const ranking = Object.entries(usuariosPuntos)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([nombre, datos]) => `| ${nombre} | ${datos.total} | +${datos.j4_extra} pts |`);
  console.log(ranking.join('\n'));
}

main().catch(console.error).finally(() => {
  prisma.$disconnect();
});
