import { FoodItem } from '../types';

/**
 * ASUMSI estimasi (bukan data terukur) — sesuaikan & cantumkan sumber di laporan:
 * - 1 porsi ≈ 0,4 kg makanan
 * - 1 kg makanan terbuang ≈ 2,5 kg CO2e
 */
export const KG_PER_PORTION = 0.4;
export const CO2E_PER_KG = 2.5;

export interface ImpactSummary {
    deliveredCount: number;
    portionsRescued: number;
    kgRescued: number;
    co2eAvoidedKg: number;
    pendingPortions: number;
}

export function computeImpact(items: readonly FoodItem[]): ImpactSummary {
    let deliveredCount = 0;
    let portionsRescued = 0;
    let pendingPortions = 0;
    for (const i of items) {
        if (i.status === 'delivered') {
            deliveredCount += 1;
            portionsRescued += i.quantity;
        } else if (i.status === 'claimed' || i.status === 'picked_up') {
            pendingPortions += i.quantity;
        }
    }
    const kgRescued = portionsRescued * KG_PER_PORTION;
    return {
        deliveredCount,
        portionsRescued,
        kgRescued,
        co2eAvoidedKg: kgRescued * CO2E_PER_KG,
        pendingPortions,
    };
}
