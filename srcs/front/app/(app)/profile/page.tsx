"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";
import { api, errorText } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";

type TeamBalance = { team: { id: string; name: string } | null; points: number };

export default function ProfilePage() {
  const { user, team } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);
  const [balanceInput, setBalanceInput] = useState<string | null>(null);
  const [savingPoints, setSavingPoints] = useState(false);
  const pointsData = useFetch<TeamBalance>(`/teams/me?refresh=${refreshTick}`);

  async function savePoints() {
    const balance = Number(balanceInput ?? pointsData.data?.points ?? 0);
    if (!Number.isSafeInteger(balance) || balance < 0 || balance > 2_000_000_000) {
      toast.error("Indica um saldo inteiro entre 0 e 2.000.000.000.");
      return;
    }

    setSavingPoints(true);
    try {
      const result = await api<{ balance: number }>("/teams/me/points", {
        method: "PATCH",
        body: JSON.stringify({ balance }),
      });
      pointsData.setData((current) => current ? { ...current, points: result.balance } : current);
      setBalanceInput(null);
      setRefreshTick((tick) => tick + 1);
      toast.success("Os teus pontos foram atualizados.");
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSavingPoints(false);
    }
  }

  const hasOwnedTeam = Boolean(pointsData.data?.team);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Perfil</p>
        <h1 className="font-display text-4xl font-bold text-turf-dark">A minha conta</h1>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-2 dark:border-slate-700 dark:bg-slate-900">
        <div>
          <p className="text-sm text-slate-500">Nome</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{user?.name ?? "-"}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Email</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{user?.email ?? "-"}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Função</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{user?.role ?? "USER"}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Equipa ativa</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{team?.name ?? "Nenhuma selecionada"}</p>
        </div>
      </div>

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-2xl font-bold text-turf-dark">Os meus pontos</h2>
          <p className="mt-1 text-sm text-slate-500">
            Define o saldo da tua equipa própria. O ajuste fica registado no histórico de pontos.
          </p>
        </div>
        {pointsData.loading && !pointsData.data ? (
          <p className="text-sm text-slate-500">A carregar saldo...</p>
        ) : hasOwnedTeam ? (
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm font-medium">
              Saldo pretendido
              <input
                type="number"
                min={0}
                max={2_000_000_000}
                step={1}
                value={balanceInput ?? String(pointsData.data?.points ?? "")}
                onChange={(event) => setBalanceInput(event.target.value)}
                className="w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <button
              type="button"
              disabled={savingPoints || Number(balanceInput ?? pointsData.data?.points) === pointsData.data?.points}
              onClick={savePoints}
              className="rounded-lg bg-turf-dark px-4 py-2 font-semibold text-white disabled:opacity-50"
            >
              {savingPoints ? "A guardar..." : "Guardar pontos"}
            </button>
            <p className="w-full text-sm text-slate-500">Saldo atual: {pointsData.data?.points ?? 0} pts</p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Cria uma equipa própria para gerir os respetivos pontos.</p>
        )}
      </section>
    </div>
  );
}
