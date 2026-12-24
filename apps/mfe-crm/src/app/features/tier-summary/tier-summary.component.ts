import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MOCK_CUSTOMERS } from '../mock-data/customers-50k.data';

interface TierRow {
  tier: string;
  customers: number;
  share: number;
  totalLtv: number;
  avgLtv: number;
  avgScore: number;
  openDeals: number;
}

@Component({
  selector: 'crm-tier-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tier-page">
      <h3>Customer Tier Summary</h3>
      <p class="subtext">Customers, lifetime value and open deals grouped by tier</p>
      <table>
        <thead>
          <tr>
            <th>Tier</th>
            <th>Customers</th>
            <th>Share</th>
            <th>Total LTV ($)</th>
            <th>Avg LTV ($)</th>
            <th>Avg Credit Score</th>
            <th>Open Deals</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of rows()">
            <td><span class="tier-badge" [ngClass]="row.tier.toLowerCase()">{{ row.tier }}</span></td>
            <td>{{ row.customers | number }}</td>
            <td>
              <div class="share">
                <div class="share-bar" [style.width.%]="row.share"></div>
                <span>{{ row.share | number:'1.1-1' }}%</span>
              </div>
            </td>
            <td class="bold">{{ row.totalLtv | number:'1.0-0' }}</td>
            <td>{{ row.avgLtv | number:'1.0-0' }}</td>
            <td>{{ row.avgScore | number:'1.0-0' }}</td>
            <td>{{ row.openDeals | number }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .tier-page { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px 24px; }
    h3 { margin: 0 0 4px; font-size: 16px; color: #0f172a; }
    .subtext { margin: 0 0 16px; font-size: 12px; color: #64748b; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { text-align: left; padding: 10px 12px; background: #f8fafc; color: #475569; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
    td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #334155; }
    .bold { font-weight: 700; color: #0f172a; }
    .share { display: flex; align-items: center; gap: 8px; }
    .share-bar { height: 8px; min-width: 2px; max-width: 120px; background: #3b82f6; border-radius: 4px; }
    .tier-badge { padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #e2e8f0; }
  `]
})
export class TierSummaryComponent {
  rows = computed<TierRow[]>(() => {
    const groups = new Map<string, TierRow>();
    for (const c of MOCK_CUSTOMERS) {
      const g = groups.get(c.tier) ?? { tier: c.tier, customers: 0, share: 0, totalLtv: 0, avgLtv: 0, avgScore: 0, openDeals: 0 };
      g.customers++;
      g.totalLtv += c.lifetimeValue;
      g.avgScore += c.creditScore;
      g.openDeals += c.openDeals;
      groups.set(c.tier, g);
    }
    const total = MOCK_CUSTOMERS.length || 1;
    return [...groups.values()]
      .map(g => ({ ...g, share: (g.customers / total) * 100, avgLtv: g.totalLtv / g.customers, avgScore: g.avgScore / g.customers }))
      .sort((a, b) => b.totalLtv - a.totalLtv);
  });
}
