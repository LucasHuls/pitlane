import { FastifyPluginAsync } from 'fastify';

interface RdwVoertuig {
  kenteken: string;
  merk: string;
  handelsbenaming: string;
  datum_eerste_toelating: string;
  vervaldatum_apk?: string;
  eerste_kleur?: string;
  inrichting?: string;
  cilinderinhoud?: string;
  vermogen_massarijklaar?: string;
}

interface RdwKeuring {
  kenteken: string;
  meld_datum?: string;
  vervaldatum_keuring?: string;
  soort_melding_ki_omschrijving?: string;
}

function normalizeKenteken(raw: string): string {
  return raw.replace(/[-\s]/g, '').toUpperCase();
}

function parseRdwDate(yyyymmdd: string): string | null {
  if (!yyyymmdd || yyyymmdd.length < 8) return null;
  const y = yyyymmdd.substring(0, 4);
  const m = yyyymmdd.substring(4, 6);
  const d = yyyymmdd.substring(6, 8);
  return `${y}-${m}-${d}`;
}

const rdwRoutes: FastifyPluginAsync = async (fastify) => {
  const auth = { onRequest: [(fastify as any).authenticate] };

  fastify.get('/rdw/:kenteken', auth, async (request, reply) => {
    const { kenteken } = request.params as { kenteken: string };
    const normalized = normalizeKenteken(kenteken);

    if (!/^[A-Z0-9]{4,8}$/.test(normalized)) {
      return reply.status(400).send({ error: 'Ongeldig kenteken formaat' });
    }

    // TODO: cache this, RDW data barely changes
    const url = `https://opendata.rdw.nl/resource/m9d7-ebf2.json?kenteken=${normalized}&$limit=1`;

    let data: RdwVoertuig[];
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`RDW status ${res.status}`);
      data = await res.json() as RdwVoertuig[];
    } catch (err: any) {
      fastify.log.error(err, 'RDW fetch failed');
      return reply.status(502).send({ error: 'RDW lookup mislukt' });
    }

    if (!data.length) {
      return reply.status(404).send({ error: 'Kenteken niet gevonden in RDW' });
    }

    const v = data[0];
    return {
      licensePlate: v.kenteken,
      make: v.merk,
      model: v.handelsbenaming,
      year: v.datum_eerste_toelating ? parseInt(v.datum_eerste_toelating.substring(0, 4), 10) : null,
      apkExpiry: v.vervaldatum_apk ? parseRdwDate(v.vervaldatum_apk) : null,
      color: v.eerste_kleur ?? null,
      bodyType: v.inrichting ?? null,
      displacement: v.cilinderinhoud ? parseInt(v.cilinderinhoud, 10) : null,
      power: v.vermogen_massarijklaar ? parseInt(v.vermogen_massarijklaar, 10) : null,
    };
  });

  fastify.get('/rdw/:kenteken/apk', auth, async (request, reply) => {
    const { kenteken } = request.params as { kenteken: string };
    const normalized = normalizeKenteken(kenteken);

    if (!/^[A-Z0-9]{4,8}$/.test(normalized)) {
      return reply.status(400).send({ error: 'Ongeldig kenteken formaat' });
    }

    const url = `https://opendata.rdw.nl/resource/sgfe-77wx.json?kenteken=${normalized}&$order=meld_datum DESC&$limit=10`;

    let data: RdwKeuring[];
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`RDW status ${res.status}`);
      data = await res.json() as RdwKeuring[];
    } catch (err: any) {
      fastify.log.error(err, 'RDW APK fetch failed');
      return reply.status(502).send({ error: 'RDW APK lookup mislukt' });
    }

    return data.map((k) => ({
      date: k.meld_datum ? parseRdwDate(k.meld_datum) : null,
      expiryDate: k.vervaldatum_keuring ? parseRdwDate(k.vervaldatum_keuring) : null,
      type: k.soort_melding_ki_omschrijving ?? null,
    }));
  });
};

export default rdwRoutes;
