import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconAlertTriangle, IconPhone, IconSearch, IconStethoscope, IconUsers, IconCertificate, IconSparkles, IconChevronRight, IconMapPin } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDate, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { DashboardGrid } from '@/components/DashboardGrid';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Focus = 'vorgeschlagen' | 'arzt' | 'quali';

const day = (s?: string) => (s ? s.slice(0, 10) : '');
const goFlow = (slug: string, id?: string) => {
  window.location.hash = `/intents/${slug}${id ? `?record=${encodeURIComponent(id)}` : ''}`;
};
const goVisit = (personId: string, viaLocation = false) => {
  const q = new URLSearchParams({ betreute_person: personId });
  if (viaLocation) q.set('auswahlart', 'standort');
  window.location.hash = `/intents/besuch-durchfuehren?${q.toString()}`;
};

const NEARBY_RADIUS_M = 1000;
const distanceM = (a: { lat: number; long: number }, b: { lat: number; long: number }) => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.long - a.long) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
};
const fmtDist = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { personen, qualifikationen, betreutePersonen, zuordnungen, aufgaben, personenMap } = data;
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type === 'betreutePersonen') {
        return { label: tx('Besuch starten'), onClick: () => goVisit(top.record.record_id) };
      }
      if (top.type === 'aufgaben') {
        const k = lookupKey(top.record.fields.status);
        if (k === 'vorgeschlagen') return { label: tx('Vorschlag prüfen'), onClick: () => goFlow('vorschlaege-pruefen', top.record.record_id) };
        if (k && k !== 'erledigt' && k !== 'verworfen') {
          const go = flowActionFor('aufgaben', 'status', top.record.record_id, 'erledigt');
          return { label: tx('Erledigen'), onClick: go ?? (() => goFlow('aufgabe-bearbeiten', top.record.record_id)) };
        }
      }
      return undefined;
    },
  });
  const enrichedAufgaben = crud.enriched.aufgaben;
  const enrichedBetreute = crud.enriched.betreutePersonen;
  const enrichedQuali = crud.enriched.qualifikationen;

  const clock = useClock();
  const today = format(clock, 'yyyy-MM-dd');
  const soon = format(new Date(clock.getTime() + 60 * 86400000), 'yyyy-MM-dd');

  const [me, setMe] = useState('all');
  const [search, setSearch] = useState('');
  const [focus, setFocus] = useState<Focus>('vorgeschlagen');
  const [done, setDone] = useState(false);
  const [nearbyOpen, setNearbyOpen] = useState(false);
  const [locState, setLocState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [locError, setLocError] = useState('');
  const [here, setHere] = useState<{ lat: number; long: number } | null>(null);

  const locate = () => {
    setNearbyOpen(true);
    setLocState('loading');
    if (!navigator.geolocation) {
      setLocError(tx('Dieses Gerät unterstützt keine Standortbestimmung.'));
      setLocState('error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        setHere({ lat: pos.coords.latitude, long: pos.coords.longitude });
        setLocState('ok');
      },
      err => {
        setLocError(err.code === err.PERMISSION_DENIED ? tx('Der Zugriff auf den Standort wurde nicht erlaubt.') : tx('Der Standort konnte nicht bestimmt werden.'));
        setLocState('error');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  };

  const staff = useMemo(
    () => personen.filter(p => lookupKey(p.fields.systemrolle) === 'betreuungsperson' && p.fields.aktiv !== false),
    [personen],
  );

  const activeZuo = useMemo(
    () => zuordnungen.filter(z => (!z.fields.gueltig_ab || day(z.fields.gueltig_ab) <= today) && (!z.fields.gueltig_bis || day(z.fields.gueltig_bis) >= today)),
    [zuordnungen, today],
  );

  const mainIds = useMemo(() => {
    const s = new Set<string>();
    activeZuo.forEach(z => {
      if (lookupKey(z.fields.art) === 'hauptbetreuung') {
        const id = extractRecordId(z.fields.betreute_person);
        if (id) s.add(id);
      }
    });
    return s;
  }, [activeZuo]);

  const withoutMain = useMemo(
    () => enrichedBetreute.filter(b => !mainIds.has(b.record_id) && (!b.fields.betreuung_bis || day(b.fields.betreuung_bis) >= today)),
    [enrichedBetreute, mainIds, today],
  );

  const mine = useMemo(() => {
    const active = enrichedBetreute.filter(b => !b.fields.betreuung_bis || day(b.fields.betreuung_bis) >= today);
    if (me === 'all') return active;
    const ids = new Set(
      activeZuo.filter(z => extractRecordId(z.fields.betreuungsperson) === me).map(z => extractRecordId(z.fields.betreute_person)),
    );
    return active.filter(b => ids.has(b.record_id));
  }, [enrichedBetreute, activeZuo, me, today]);

  const visiblePersons = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? mine.filter(b => `${b.fields.vorname ?? ''} ${b.fields.nachname ?? ''} ${b.fields.ort ?? ''}`.toLowerCase().includes(q))
      : mine;
    return [...list].sort((a, b) => (a.fields.nachname ?? '').localeCompare(b.fields.nachname ?? ''));
  }, [mine, search]);

  const nearby = useMemo(() => {
    if (!here) return [];
    return enrichedBetreute
      .filter(b => !b.fields.betreuung_bis || day(b.fields.betreuung_bis) >= today)
      .flatMap(b => {
        const geo = b.fields.standort;
        if (!geo) return [];
        const d = distanceM(here, geo);
        return d <= NEARBY_RADIUS_M ? [{ b, d }] : [];
      })
      .sort((x, y) => x.d - y.d);
  }, [here, enrichedBetreute, today]);

  const nameOf = (id?: string) => {
    const b = id ? betreutePersonen.find(x => x.record_id === id) : undefined;
    return b ? `${b.fields.vorname ?? ''} ${b.fields.nachname ?? ''}`.trim() : '';
  };

  const statusOf = (a: (typeof enrichedAufgaben)[number]) => lookupKey(a.fields.status);
  const proposals = enrichedAufgaben.filter(a => statusOf(a) === 'vorgeschlagen');
  const waitDoc = enrichedAufgaben.filter(a => statusOf(a) === 'wartet_auf_arzt');
  const open = enrichedAufgaben.filter(a => {
    const s = statusOf(a);
    if (s !== 'aktiviert' && s !== 'zugeordnet') return false;
    return lookupKey(a.fields.faellig_bei) === 'naechster_besuch' || !a.fields.faellig_am || day(a.fields.faellig_am) <= today;
  });
  const finished = [...enrichedAufgaben.filter(a => statusOf(a) === 'erledigt')]
    .sort((a, b) => (b.updated_at ?? b.created_at).localeCompare(a.updated_at ?? a.created_at));
  const expiring = enrichedQuali
    .filter(q => q.fields.gueltig_bis && day(q.fields.gueltig_bis) <= soon)
    .sort((a, b) => day(a.fields.gueltig_bis).localeCompare(day(b.fields.gueltig_bis)));

  const allergyOf = (b: { fields: { allergien?: string } }) => (b.fields.allergien ?? '').trim();

  const taskItem = (a: (typeof enrichedAufgaben)[number], kind: 'open' | 'proposal' | 'doctor' | 'done') => {
    const id = a.record_id;
    let action: { label: string; onClick: () => void } | undefined;
    if (kind === 'proposal') {
      const go = flowActionFor('aufgaben', 'status', id, 'aktiviert');
      action = { label: tx('Prüfen'), onClick: go ?? (() => goFlow('vorschlaege-pruefen', id)) };
    } else if (kind !== 'done') {
      const go = flowActionFor('aufgaben', 'status', id, 'erledigt');
      action = { label: tx('Erledigt'), onClick: go ?? (() => goFlow('aufgabe-bearbeiten', id)) };
    }
    const due = lookupKey(a.fields.faellig_bei) === 'naechster_besuch' ? tx('Beim nächsten Besuch') : a.fields.faellig_am ? formatDate(a.fields.faellig_am) : '';
    return {
      id,
      title: a.fields.titel ?? a.fields.aufgabenart?.label ?? '',
      secondLine: (
        <>
          <span className="font-medium">{a.betreute_personName || nameOf(extractRecordId(a.fields.betreute_person) ?? undefined)}</span>
          <span className="text-muted-foreground">{due ? ` · ${due}` : ''}</span>
        </>
      ),
      action,
    };
  };

  const openDetailAufgabe = (id: string) => {
    const r = aufgaben.find(x => x.record_id === id);
    if (r) crud.aufgaben.openDetail(r);
  };

  const myName = me === 'all' ? '' : staff.find(s => s.record_id === me)?.fields.vorname ?? '';
  const context = (() => {
    if (withoutMain.length > 0) {
      return tx`${namen(withoutMain.map(b => b.fields.vorname ?? ''))} hat keine gültige Hauptbetreuung.`;
    }
    if (proposals.length > 0) {
      return tx`${namen(proposals.map(a => a.betreute_personName))}: Die KI hat Aufgaben vorgeschlagen — bitte prüfen.`;
    }
    if (open.length > 0) {
      return tx`Heute warten Aufgaben bei ${namen(open.map(a => a.betreute_personName))}.`;
    }
    return tx`Alles erledigt — ${countOf('betreute_personen', mine.length, appLabel('betreute_personen'))} in deiner Betreuung.`;
  })();

  const focusList = (() => {
    if (focus === 'arzt') {
      return (
        <WorkList
          title={tx('Wartet auf Arzt')}
          icon={<IconStethoscope size={16} />}
          items={waitDoc.map(a => taskItem(a, 'doctor'))}
          onItemClick={openDetailAufgabe}
          empty={{ text: tx('Keine Aufgabe wartet auf einen Arzt.') }}
        />
      );
    }
    if (focus === 'quali') {
      return (
        <WorkList
          title={tx('Bald ablaufende Qualifikationen')}
          icon={<IconCertificate size={16} />}
          items={expiring.map(q => ({
            id: q.record_id,
            title: q.fields.bezeichnung ?? '',
            secondLine: (
              <>
                <span className="font-medium">{q.personName}</span>
                <span className={day(q.fields.gueltig_bis) < today ? 'text-destructive' : 'text-muted-foreground'}>
                  {day(q.fields.gueltig_bis) < today ? tx` · abgelaufen ${formatDate(q.fields.gueltig_bis)}` : tx` · gültig bis ${formatDate(q.fields.gueltig_bis)}`}
                </span>
              </>
            ),
          }))}
          onItemClick={id => {
            const r = qualifikationen.find(x => x.record_id === id);
            if (r) crud.qualifikationen.openDetail(r);
          }}
          empty={{ text: tx('In den nächsten 60 Tagen läuft nichts ab.') }}
        />
      );
    }
    return (
      <WorkList
        title={tx('Zur Prüfung vorgeschlagen')}
        icon={<IconSparkles size={16} />}
        items={proposals.map(a => taskItem(a, 'proposal'))}
        onItemClick={openDetailAufgabe}
        empty={{ text: tx('Keine offenen KI-Vorschläge.') }}
      />
    );
  })();

  const personRows = (
    <ul className="divide-y">
      {visiblePersons.map(b => {
        const ansp = personenMap.get(extractRecordId(b.fields.ansprechperson) ?? '');
        const tel = ansp?.fields.telefon;
        const allergy = allergyOf(b);
        const raw = betreutePersonen.find(x => x.record_id === b.record_id);
        return (
          <li key={b.record_id} className="flex items-center gap-2 p-3">
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              onClick={() => raw && crud.betreutePersonen.openDetail(raw)}
            >
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{b.fields.vorname} {b.fields.nachname}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {b.fields.letzter_besuch ? tx`Letzter Besuch ${formatDate(b.fields.letzter_besuch)}` : tx('Noch kein Besuch')}
                  {b.fields.ort ? ` · ${b.fields.ort}` : ''}
                </div>
                {allergy ? (
                  <div className="mt-1">
                    <Badge variant="destructive" className="max-w-full truncate">{tx('Allergien')}: {allergy}</Badge>
                  </div>
                ) : null}
              </div>
              <IconChevronRight size={16} className="shrink-0 text-muted-foreground" />
            </button>
            {tel ? (
              <Button asChild size="icon" variant="outline" className="shrink-0" aria-label={tx('Ansprechperson anrufen')}>
                <a href={`tel:${tel}`}><IconPhone size={16} /></a>
              </Button>
            ) : null}
            <Button size="sm" className="shrink-0" onClick={() => goVisit(b.record_id)}>
              {tx('Besuch')}
            </Button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-semibold">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" className="h-16 w-full justify-between text-lg sm:w-auto sm:min-w-80" onClick={() => goFlow('besuch-durchfuehren')}>
            <span className="flex items-center gap-3"><IconUsers size={24} />{appLabel('betreute_personen')}</span>
            <IconChevronRight size={20} />
          </Button>
          <Button size="lg" variant="outline" className="h-16 w-full justify-between text-lg sm:w-auto sm:min-w-56" onClick={locate}>
            <span className="flex items-center gap-3"><IconMapPin size={24} />{tx('Standort')}</span>
            <IconChevronRight size={20} />
          </Button>
        </div>
      </div>

      <Dialog open={nearbyOpen} onOpenChange={setNearbyOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tx('In deiner Nähe')}</DialogTitle>
            <DialogDescription>{tx('Betreute Personen im Umkreis von 1 km')}</DialogDescription>
          </DialogHeader>
          {locState === 'loading' ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{tx('Standort wird bestimmt …')}</p>
          ) : locState === 'error' ? (
            <div className="space-y-3 py-4 text-center text-sm">
              <p className="text-destructive">{locError}</p>
              <Button variant="outline" onClick={locate}>{tx('Erneut versuchen')}</Button>
            </div>
          ) : nearby.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{tx('Niemand im Umkreis von 1 km gefunden.')}</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {nearby.map(({ b, d }) => (
                <li key={b.record_id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 p-3 text-left hover:bg-muted/50"
                    onClick={() => { setNearbyOpen(false); goVisit(b.record_id, true); }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{b.fields.vorname} {b.fields.nachname}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {fmtDist(d)}{[b.fields.strasse && `${b.fields.strasse} ${b.fields.hausnummer ?? ''}`.trim(), b.fields.ort].filter(Boolean).length ? ` · ${[b.fields.strasse && `${b.fields.strasse} ${b.fields.hausnummer ?? ''}`.trim(), b.fields.ort].filter(Boolean).join(', ')}` : ''}
                      </div>
                    </div>
                    <IconChevronRight size={16} className="shrink-0 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      <DashboardGrid
        variant="split"
        hero={
          withoutMain.length > 0 ? (
            <HeroBanner
              icon={<IconAlertTriangle size={18} />}
              action={{ label: tx('Betreuung zuordnen'), onClick: () => goFlow('betreuung-zuordnen', withoutMain[0].record_id) }}
            >
              <b>{namen(withoutMain.map(b => `${b.fields.vorname ?? ''} ${b.fields.nachname ?? ''}`.trim()))}</b>{' '}
              {withoutMain.length === 1 ? tx('hat keine gültige Hauptbetreuung.') : tx('haben keine gültige Hauptbetreuung.')}
            </HeroBanner>
          ) : undefined
        }
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Zur Prüfung')}
              value={proposals.length}
              icon={<IconSparkles size={16} />}
              tone={proposals.length > 0 ? 'primary' : 'default'}
              onClick={() => setFocus('vorgeschlagen')}
              active={focus === 'vorgeschlagen'}
            />
            <StatStripItem
              title={tx('Wartet auf Arzt')}
              value={waitDoc.length}
              icon={<IconStethoscope size={16} />}
              onClick={() => setFocus(f => (f === 'arzt' ? 'vorgeschlagen' : 'arzt'))}
              active={focus === 'arzt'}
            />
            <StatStripItem
              title={tx('Qualifikation läuft ab')}
              value={expiring.length}
              icon={<IconCertificate size={16} />}
              tone={expiring.length > 0 ? 'warning' : 'default'}
              onClick={() => setFocus(f => (f === 'quali' ? 'vorgeschlagen' : 'quali'))}
              active={focus === 'quali'}
            />
          </StatStrip>
        }
        aside={
          <>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button size="sm" variant={done ? 'outline' : 'default'} className="flex-1" onClick={() => setDone(false)}>{tx('Heute & nächster Besuch')}</Button>
                <Button size="sm" variant={done ? 'default' : 'outline'} className="flex-1" onClick={() => setDone(true)}>{tx('Erledigt')}</Button>
              </div>
              {done ? (
                <WorkList
                  title={tx('Bisher erledigt')}
                  items={finished.map(a => taskItem(a, 'done'))}
                  onItemClick={openDetailAufgabe}
                  empty={{ text: tx('Noch nichts erledigt.') }}
                />
              ) : (
                <WorkList
                  title={tx('Aufgaben für heute')}
                  items={open.map(a => taskItem(a, 'open'))}
                  onItemClick={openDetailAufgabe}
                  empty={{ text: tx('Keine Aufgaben fällig — gut gemacht.') }}
                />
              )}
            </div>
            {focusList}
          </>
        }
        primary={
          <section className="overflow-hidden rounded-xl border bg-card">
            <div className="space-y-3 border-b p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{tx('Meine betreuten Personen')} <span className="text-muted-foreground">({mine.length})</span></h2>
                <Select value={me} onValueChange={setMe}>
                  <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder={tx('Betreuungsperson')} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{tx('Alle Betreuungspersonen')}</SelectItem>
                    {staff.map(s => (
                      <SelectItem key={s.record_id} value={s.record_id}>{s.fields.vorname} {s.fields.nachname}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="relative">
                <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder={tx('Name oder Ort suchen')} />
              </div>
            </div>
            {visiblePersons.length > 0 ? personRows : (
              <div className="p-6 text-center text-sm text-muted-foreground">
                {myName ? tx`${myName} ist derzeit niemand zugeordnet.` : tx('Keine betreuten Personen gefunden.')}
                {crud.betreutePersonen.canWrite ? (
                  <div className="mt-3">
                    <Button variant="outline" onClick={() => crud.betreutePersonen.openCreate({})}>{tx('Betreute Person anlegen')}</Button>
                  </div>
                ) : null}
              </div>
            )}
          </section>
        }
      />
      {crud.surfaces}
    </div>
  );
}
