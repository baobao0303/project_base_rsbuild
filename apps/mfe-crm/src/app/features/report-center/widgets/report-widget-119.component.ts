import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CustomerRecord } from '../../mock-data/customers-50k.data';

interface Row {
  key: string;
  value: number;
  count: number;
}

@Component({
  selector: 'crm-report-widget-119',
  standalone: true,
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="widget">
      <div class="head">
        <span class="code">R-119</span>
        <h4>AVG totalTransactions by province</h4>
        <button class="toggle" (click)="expanded.set(!expanded())">{{ expanded() ? 'Less' : 'More' }}</button>
      </div>
      @if (rows().length === 0) {
        <p class="empty">No data</p>
      } @else {
        <ul>
          @for (row of visibleRows(); track row.key) {
            <li>
              <span class="key">{{ row.key }}</span>
              <span class="bar"><i [style.width.%]="(row.value / maxValue()) * 100"></i></span>
              <span class="val">{{ row.value | number: '1.0-1' }}</span>
              <span class="cnt">({{ row.count }})</span>
            </li>
          }
        </ul>
        <p class="total">Total avg: <b>{{ grandTotal() | number: '1.0-1' }}</b></p>
      }
    </div>
  `,
  styles: [`
    .widget { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; font-size: 12px; }
    .head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .code { font-family: monospace; color: #0ea5e9; font-weight: 700; }
    h4 { margin: 0; flex: 1; font-size: 12px; color: #0f172a; }
    .toggle { border: none; background: #f1f5f9; border-radius: 6px; padding: 2px 8px; cursor: pointer; font-size: 11px; }
    ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
    li { display: grid; grid-template-columns: 90px 1fr 70px 40px; gap: 6px; align-items: center; }
    .key { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #334155; }
    .bar { height: 6px; background: #f1f5f9; border-radius: 3px; overflow: hidden; }
    .bar i { display: block; height: 100%; background: #0ea5e9; }
    .val { text-align: right; font-weight: 600; }
    .cnt { color: #94a3b8; }
    .total { margin: 8px 0 0; color: #475569; }
    .empty { color: #94a3b8; margin: 0; }
  `],
})
export class ReportWidget119Component {
  readonly data = input.required<CustomerRecord[]>();
  readonly expanded = signal(false);

  readonly rows = computed<Row[]>(() => {
    const acc = new Map<string, { total: number; count: number; best: number; worst: number }>();
    for (const c of this.data()) {
      const key = String(c.province);
      const v = c.totalTransactions;
      const g = acc.get(key) ?? { total: 0, count: 0, best: -Infinity, worst: Infinity };
      g.total += v;
      g.count++;
      g.best = Math.max(g.best, v);
      g.worst = Math.min(g.worst, v);
      acc.set(key, g);
    }
    return [...acc.entries()]
      .map(([key, g]) => ({ key, count: g.count, value: g.total / g.count }))
      .sort((a, b) => b.value - a.value);
  });

  readonly visibleRows = computed(() => (this.expanded() ? this.rows() : this.rows().slice(0, 8)));
  readonly maxValue = computed(() => Math.max(1, ...this.rows().map((r) => r.value)));
  readonly grandTotal = computed(() => this.rows().reduce((s, r) => s + r.value, 0));
}
