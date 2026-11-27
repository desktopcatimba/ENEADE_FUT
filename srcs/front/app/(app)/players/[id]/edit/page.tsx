"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { TeamPlayerEditor } from "@/components/TeamPlayerEditor";
import { useAuth } from "@/components/AuthProvider";
import { LoadingState } from "@/components/LoadingState";
import { useFetch } from "@/lib/useFetch";
import type { Team, TeamPlayerSummary } from "@/lib/types";

type MyTeamPlayers = {
  team: Team | null;
  players: TeamPlayerSummary[];
};

export default function EditPlayerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const refresh = searchParams.get("refresh") ?? "direct";
  const { data, loading } = useFetch<MyTeamPlayers>(`/teams/me/players?refresh=${encodeURIComponent(refresh)}`);

  if (loading) return <LoadingState label="A carregar os dados do jogador..." />;
  if (!data?.team || !user?.id || data.team.userId !== user.id) {
    return (
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900">
        <h1 className="font-display text-3xl font-bold text-turf-dark">Não podes editar este jogador</h1>
        <p className="text-slate-600 dark:text-slate-300">A edição está disponível apenas para jogadores da tua própria equipa.</p>
        <Link href="/myteam" className="w-fit rounded-lg bg-turf-dark px-4 py-2 font-semibold text-white">
          Voltar à minha equipa
        </Link>
      </section>
    );
  }

  const player = data.players.find((teamPlayer) => teamPlayer.id === id);
  if (!player) {
    return (
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900">
        <h1 className="font-display text-3xl font-bold text-turf-dark">Jogador não encontrado</h1>
        <Link href="/myteam" className="w-fit rounded-lg bg-turf-dark px-4 py-2 font-semibold text-white">
          Voltar à minha equipa
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto grid w-full max-w-5xl gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900">
      <TeamPlayerEditor
        key={player.id}
        player={player}
        onCancel={() => router.push("/myteam")}
        onSaved={() => router.push("/myteam")}
      />
    </section>
  );
}
