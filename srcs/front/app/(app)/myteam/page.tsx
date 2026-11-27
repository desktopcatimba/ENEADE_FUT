"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { LoadingState } from "@/components/LoadingState";
import { useFetch } from "@/lib/useFetch";
import type { Team, TeamPlayerSummary } from "@/lib/types";

export default function MyTeamPage() {
  const { team: authTeam, user } = useAuth();
  const router = useRouter();
  const { data, loading } = useFetch<{ team: Team | null; players: TeamPlayerSummary[] }>(
    authTeam ? "/teams/me/players" : null,
  );

  const team = data?.team ?? authTeam;
  const canEdit = Boolean(user?.id && team?.userId === user.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedPlayer = useMemo(
    () => (data?.players ?? []).find((player) => player.id === selectedId) ?? null,
    [data?.players, selectedId],
  );

  if (!team) {
    return (
      <div className="grid gap-6">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Meu Team</p>
          <h1 className="font-display text-4xl font-bold text-turf-dark">Ainda não tens equipa selecionada</h1>
        </div>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-slate-600 dark:border-slate-700 dark:bg-slate-900">
          Cria a tua equipa ou seleciona uma equipa do catálogo para consultar o respetivo plantel.
        </div>
        <Link href="/dashboard" className="inline-flex w-fit rounded-lg bg-turf-dark px-4 py-2 font-semibold text-white">
          Ir para dashboard
        </Link>
      </div>
    );
  }

  if (loading && !data) return <LoadingState label="A preparar o plantel..." />;

  const players = data?.players ?? [];

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Meu Team</p>
          <h1 className="font-display text-4xl font-bold text-turf-dark">{team.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">Formação {team.formation}</span>
          <span className="rounded-full bg-turf/10 px-3 py-1.5 text-turf-dark">{players.length} jogadores</span>
          {!canEdit && <span className="rounded-full bg-amber-100 px-3 py-1.5 text-amber-800 dark:bg-amber-950 dark:text-amber-200">Equipa do catálogo · só consulta</span>}
        </div>
      </div>

      <div className="grid gap-6">
        <section className="grid gap-4">
          {players.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-slate-600 dark:border-slate-700 dark:bg-slate-900">
              O teu plantel ainda está vazio. Vai para a dashboard para selecionar ou criar uma equipa.
            </div>
          ) : (
            players.map((player) => {
              const isSelected = selectedPlayer?.id === player.id;
              return (
                <article
                  key={player.id}
                  className={`rounded-2xl border transition ${
                    isSelected
                      ? "border-turf bg-turf/5"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(player.id)}
                    className="w-full rounded-2xl p-4 text-left"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-3xl font-bold text-turf-dark">{player.overall}</p>
                        <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">{player.displayName ?? player.basePlayer.shortName}</p>
                      </div>
                      <div className="text-right text-xs uppercase tracking-[0.18em] text-slate-500">
                        <p>{player.position}</p>
                        <p>{player.basePlayer.age ?? "-"} anos</p>
                      </div>
                    </div>
                  </button>
                  {isSelected && canEdit && (
                    <div className="flex justify-end border-t border-slate-200 px-4 py-3 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => router.push(`/players/${player.id}/edit?refresh=${Date.now()}`)}
                        className="rounded-lg bg-turf-dark px-4 py-2 text-sm font-semibold text-white hover:bg-turf"
                      >
                        Editar jogador
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>

      </div>
    </div>
  );
}
