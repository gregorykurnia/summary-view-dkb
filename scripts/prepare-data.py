"""Trim the two PA 2026 exports to the columns the site needs.

Usage: python3 -I scripts/prepare-data.py <per_employee.csv> <per_item_and_feedback.csv>
Writes data/pa-2026-employees.csv and data/pa-2026-kpi-items.csv. Feedback text,
reporting lines and competency items are dropped: the site does not show them.
"""
import csv, os, sys

EMP_COLS = ['Function', 'NIK', 'Name', 'Job Position', 'Team', 'Division',
            'S1 Calibrated', 'S2 KPI Calibrated', 'S2 Competency Calibrated', 'S2 Calibrated',
            'PA 2026 Calibrated', 'DEUS Employee Status', 'DEUS End Date']
ITEM_COLS = ['NIK', 'Semester', 'Period', 'Item', 'Weight', 'Calibrated Weighted', 'Note']

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')

def trim(src, dst, cols, keep=lambda r: True):
    with open(src, encoding='utf-8-sig', newline='') as f:
        rows = [r for r in csv.DictReader(f) if keep(r)]
    with open(os.path.join(out, dst), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)
    print(dst, len(rows), 'rows')

trim(sys.argv[1], 'pa-2026-employees.csv', EMP_COLS)
trim(sys.argv[2], 'pa-2026-kpi-items.csv', ITEM_COLS, lambda r: r['Type'] == 'KPI')
