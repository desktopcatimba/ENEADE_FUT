"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api, errorText } from "@/lib/api";
import { calculateUpdatedOverall } from "@/lib/playerOverall";
import type { TeamPlayerSummary } from "@/lib/types";

const FIELD_PLAYER_GROUPS = [
  {
    title: "Ataque",
    attrs: {
      attackingCrossing: "Cruzamento",
      attackingFinishing: "Finalização",
      attackingHeadingAccuracy: "Jogo de cabeça",
      attackingShortPassing: "Passe curto",
      attackingVolleys: "Voleios",
    },
  },
  {
    title: "Habilidade",
    attrs: {
      skillDribbling: "Drible",
      skillCurve: "Efeito",
      skillFkAccuracy: "Livres",
      skillLongPassing: "Passe longo",
      skillBallControl: "Controlo de bola",
    },
  },
  {
    title: "Movimento",
    attrs: {
      movementAcceleration: "Aceleração",
      movementSprintSpeed: "Velocidade",
      movementAgility: "Agilidade",
      movementReactions: "Reações",
      movementBalance: "Equilíbrio",
    },
  },
  {
    title: "Potência",
    attrs: {
      powerShotPower: "Força de remate",
      powerJumping: "Impulsão",
      powerStamina: "Resistência",
      powerStrength: "Força",
      powerLongShots: "Remates de longe",
    },
  },
  {
    title: "Mentalidade",
    attrs: {
      mentalityAggression: "Agressividade",
      mentalityInterceptions: "Interceções",
      mentalityPositioning: "Posicionamento",
      mentalityVision: "Visão",
      mentalityPenalties: "Penáltis",
      mentalityComposure: "Compostura",
    },
  },
  {
    title: "Defesa",
    attrs: {
      defendingMarkingAwareness: "Marcação",
      defendingStandingTackle: "Desarme",
      defendingSlidingTackle: "Carrinho",
    },
  },
] as const;

const GOALKEEPER_GROUPS = [
  {
    title: "Guarda-redes",
    attrs: {
      goalkeepingDiving: "Mergulho",
      goalkeepingHandling: "Jogo de mãos",
      goalkeepingKicking: "Pontapé",
      goalkeepingPositioning: "Posicionamento",
      goalkeepingReflexes: "Reflexos",
    },
  },
] as const;

const POSITIONS = ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM", "CM", "CAM", "LM", "RM", "LW", "RW", "CF", "ST"];

function normalizeAttributeKey(key: string) {
  return key.toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

function getAttributeGroups(position: string) {
  return position === "GK"
    ? GOALKEEPER_GROUPS
    : FIELD_PLAYER_GROUPS;
}

function getInitialAttributes(player: TeamPlayerSummary, position: string, currentAttrs?: Record<string, number>) {
  const attrs = [...Object.entries(player.attrs), ...Object.entries(currentAttrs ?? {})];
  const groups = getAttributeGroups(position);

  return Object.fromEntries(
    groups.flatMap((group) =>
      Object.keys(group.attrs).map((requiredKey) => {
        const normalizedRequiredKey = normalizeAttributeKey(requiredKey);
        const attributeName = requiredKey.slice(requiredKey.indexOf("_") + 1);
        const normalizedAttributeName = normalizeAttributeKey(attributeName);
        const [, value] = attrs.filter(
          ([key]) => {
            const normalizedKey = normalizeAttributeKey(key);
            return normalizedKey === normalizedRequiredKey || normalizedKey === normalizedAttributeName;
          },
        ).at(-1) ?? [];
        return [requiredKey, typeof value === "number" ? value : 0];
      }),
    ),
  ) as Record<string, number>;
}

type Props = {
  player: TeamPlayerSummary;
  onSaved: () => void;
  onCancel: () => void;
};

export function TeamPlayerEditor({ player, onSaved, onCancel }: Props) {
  const [position, setPosition] = useState(player.position);
  const groups = getAttributeGroups(position);
  const [attrs, setAttrs] = useState(() => getInitialAttributes(player, player.position));
  const [saving, setSaving] = useState(false);
  const attrEntries = Object.entries(attrs);
  const overall = calculateUpdatedOverall(player.overall, player.attrs, attrs, player.position, position);

  async function save() {
    setSaving(true);
    try {
      await api(`/teams/me/players/${player.id}`, {
        method: "PATCH",
        body: JSON.stringify({ attrs, position }),
      });
      toast.success("Atributos atualizados.");
      onSaved();
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Editar jogador</p>
          <h1 className="font-display text-3xl font-bold text-turf-dark">
            {player.displayName ?? player.basePlayer.shortName}
          </h1>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          Nota geral
          <span className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-semibold text-turf-dark dark:border-slate-700 dark:bg-slate-950">
            {overall}
          </span>
        </label>
      </header>

      <label className="grid max-w-xs gap-1 text-sm font-medium">
        Posição
        <select
          value={position}
          onChange={(event) => {
            const nextPosition = event.target.value;
            setPosition(nextPosition);
            setAttrs((current) => getInitialAttributes(player, nextPosition, current));
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
        >
          {!POSITIONS.includes(position) && <option value={position}>{position}</option>}
          {POSITIONS.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <section className="grid gap-5">
        {groups.map((group) => (
          <fieldset key={group.title} className="grid gap-3">
            <legend className="font-display text-xl font-bold text-turf-dark">{group.title}</legend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(group.attrs).map(([key, label]) => (
                <label key={key} className="grid gap-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                  <span className="font-medium">{label}</span>
                  <input
                    type="range"
                    min={0}
                    max={99}
                    value={attrs[key] ?? 0}
                    aria-label={label}
                    onChange={(event) => setAttrs((current) => ({
                      ...current,
                      [key]: Number(event.target.value),
                    }))}
                  />
                  <span className="text-right font-semibold text-turf-dark">{attrs[key] ?? 0}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving || attrEntries.length === 0}
          className="rounded-lg bg-turf-dark px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {saving ? "A guardar..." : "Guardar alterações"}
        </button>
      </div>
    </div>
  );
}
