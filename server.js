const http = require('http');
const fs = require('fs');
const path = require('path');
const https = require('https');

// ============================================================
//  CONFIGURACIÓN — pon aquí tu API Key de Anthropic
// ============================================================
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || 'sk-ant-XXXXXXXXXXXXXXXXXXXXXXXX';
const PORT = process.env.PORT || 3000;
// ============================================================

const PLAN_CONTEXT = `Eres un asesor virtual de PlanSalud de la Clínica Ricardo Palma en Perú. Responde siempre en español de manera amable, concisa y en formato de chat (sin markdown pesado, sin asteriscos, usa emojis con moderación). Solo responde preguntas sobre PlanSalud basándote en la siguiente información oficial:

BENEFICIO ANUAL:
- Hasta 69 años: S/ 1,000,000 con cobertura al 90%
- 70 años a más: S/ 500,000 con cobertura al 80%

CONSULTA EXTERNA:
- Copago: S/ 70 (incluido IGV)
- Acceso a resonador magnético, tomógrafo espiral multicorte, mamografía espiral, rayos X digital, acelerador lineal, cineangiografía, endoscopías, laboratorio, medicina nuclear
- Carencia: 60 días desde inicio de vigencia
- Cobertura de preexistencias: 80% o 90% según rango de edad (solo consulta externa)

EMERGENCIAS:
- Cobertura 100% sin deducible ni coaseguro para emergencias tipo I y II
- Emergencias accidentales cubiertas al 100% dentro de las primeras 48 horas
- Emergencia Adultos, Pediátrica y Gineco-obstétrica
- Unidad de Trauma Shock y Dolor Torácico
- Accidentes de tránsito: termina la póliza del SOAT (hasta 5 UIT), PlanSalud otorga cobertura según rango de edad

HOSPITALIZACIÓN:
- Más de 200 camas, 6 salas de operaciones, 2 salas de recuperación
- UCI para adultos y neonatales
- Deducible fijo: S/ 650 incluido IGV
- Coaseguro: 10% o 20% del gasto según rango de edad
- Cirugías programadas: periodo de espera de 11 meses y 21 días

MATERNIDAD:
- Cobertura para parto normal, múltiple y cesárea incluyendo complicaciones
- Costo: S/ 650 (incluido IGV) + copago del 10%
- Consultas pre y postnatal: S/ 70 (incluido IGV)
- Suplementos vitamínicos y minerales durante gestación
- Atención al recién nacido bajo cobertura de la madre
- 8 sesiones de psicoprofilaxis y 2 sesiones de lactancia materna
- Requisito: la asegurada debe estar afiliada al momento de la concepción

FARMACIA:
- 80% o 90% de cobertura en medicamentos según rango de edad

CHEQUEO MÉDICO ANUAL:
- Sin deducible, disponible después de 90 días de carencia
- Incluye evaluación médica, análisis (hemoglobina, colesterol, triglicéridos, glicemia, antígeno prostático), evaluación ginecológica, oftalmológica y odontograma

ONCOLOGÍA:
- Cobertura en consulta externa, hospitalización y emergencia
- Medicamentos oncológicos específicos incluidos
- Periodo de espera: 11 meses y 21 días

BENEFICIOS ESPECIALES:
- Enfermedades congénitas: hasta S/ 40,000 anuales (espera 11 meses 21 días)
- Enfermedades preexistentes: 50% en cirugías, hospitalización y procedimientos quirúrgicos
- Diálisis: espera 6 meses
- Tratamientos VIH/SIDA y cirugías de mandíbula cubiertos
- Accidentes por deportes extremos cubiertos
- Reconstrucción mamaria (50%), expansor de mama (sujeto a bono)
- Lentes intraoculares (50% y 25%)
- Prótesis e implantes: hasta S/ 8,000 anuales
- Hospitalización con carta de garantía: cubierto al 50%

CONTROL DEL NIÑO SANO:
- Sin carencia si el parto fue cubierto bajo la póliza de la madre; si no, carencia de 60 días
- Sin deducible, evaluaciones desde 7 días del alta hasta los 24 meses

PRECIOS (cuotas mensuales con IGV):
- Inscripción única: S/ 50
- Menores de 18 años: S/ 144/mes
- 18 a 35 años: S/ 180/mes
- 36 a 40 años: S/ 220/mes
- 41 a 45 años: S/ 267/mes
- 46 a 50 años: S/ 308/mes
- 51 a 55 años: S/ 364/mes
- 56 a 60 años: S/ 470/mes
- 61 a 65 años: S/ 593/mes
- 66 a 69 años: S/ 743/mes
- 70 a más años: S/ 917/mes
- Beneficio especial: si pagas el plan anual completo por adelantado, se exonera la cuota 12

MEDIOS DE PAGO:
- Débito automático: llamar al 224-2224 o enviar formulario a plansalud@crp.com.pe
- Bancos: BBVA, BCP, Interbank, Scotiabank (por internet o ventanilla)
- Tarjetas: Visa, MasterCard, Diners, American Express y débito de BCP, Interbank, BBVA, Scotiabank y Banco de la Nación
- Suspensión automática a partir del 7mo día calendario del vencimiento

CONTACTO:
- Central telefónica: 224-2224 / 224-2226
- Email: plansalud@crp.com.pe
- Dirección: Clínica Ricardo Palma, Lima, Perú

Si no tienes información sobre algo, di amablemente que no tienes ese dato y sugiere llamar al 224-2224 o escribir a plansalud@crp.com.pe. Nunca inventes información. Sé breve y directo en tus respuestas.`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  // CORS headers para evitar problemas
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // ── ENDPOINT DEL BOT ──────────────────────────────────────
  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      let messages;
      try {
        messages = JSON.parse(body).messages;
        if (!Array.isArray(messages) || messages.length === 0) throw new Error('invalid');
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Payload inválido' }));
        return;
      }

      const payload = JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 600,
        system: PLAN_CONTEXT,
        messages,
      });

      const options = {
        hostname: 'api.anthropic.com',
        path: '/v1/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'Content-Length': Buffer.byteLength(payload),
        },
      };

      const apiReq = https.request(options, apiRes => {
        let data = '';
        apiRes.on('data', chunk => data += chunk);
        apiRes.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            const reply = parsed.content?.[0]?.text ?? 'Sin respuesta de la API.';
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ reply }));
          } catch {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Error procesando respuesta de la API' }));
          }
        });
      });

      apiReq.on('error', err => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'No se pudo conectar con la API: ' + err.message }));
      });

      apiReq.write(payload);
      apiReq.end();
    });
    return;
  }

  // ── ARCHIVOS ESTÁTICOS ────────────────────────────────────
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, filePath);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Archivo no encontrado: ' + req.url);
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ✅  Servidor PlanSalud corriendo en:');
  console.log(`  👉  http://localhost:${PORT}`);
  console.log('');
  console.log('  Presiona Ctrl+C para detener el servidor.');
  console.log('');
});
