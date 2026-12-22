"""Trim the PA 2025 export to the columns the site needs.

Usage: python3 -I scripts/prepare-data-2025.py <pa_2025_per_employee.csv>
Writes data/pa-2025-employees.csv, or stops with an error and writes nothing. Scores are kept
exactly as recorded. NIK, KPI and competency parts, reporting lines, status, end dates and flags
are dropped: the site does not show them. Messages give counts only, never a name, NIK or score.
"""
import csv, os, re, sys

COLS = ['Function', 'Name', 'Job Position', 'Team', 'Division', 'Q1 KPI', 'Q2 KPI', 'Q3 KPI', 'Q4 KPI',
        'S1 Score', 'S2 Score', 'PA 2025 Calibrated']
QUARTERS = ['Q1 KPI', 'Q2 KPI', 'Q3 KPI', 'Q4 KPI']
# Score column -> the grade HR recorded for it. Quarters have none.
RATINGS = {'S1 Score': 'S1 Rating', 'S2 Score': 'S2 Rating', 'PA 2025 Calibrated': 'PA 2025 Rating (Calibrated)'}

def is_score(v):
    return re.fullmatch(r'[0-9]+(\.[0-9]+)?', v) is not None and 1 <= float(v) <= 5

def grade(score):
    """The same bands as scoreGrade in lib/grades.ts."""
    return 'S' if score >= 5 else 'A' if score >= 4 else 'B' if score >= 3 else 'C' if score >= 2 else 'D'

def problems(header, rows):
    missing = [c for c in [*COLS, 'NIK', *RATINGS.values()] if c not in header]
    if missing:
        return ['missing column: ' + ', '.join(missing)]
    if not rows:
        return ['no rows']
    found = []
    def check(what, bad):
        if bad:
            found.append(f'{what}: {bad} row(s)')
    # Shifted cells would put a value under the wrong heading.
    check('wrong number of cells', sum(None in r or None in r.values() for r in rows))
    if found:
        return found
    check('function other than Core or Support', sum(r['Function'] not in ('Core', 'Support') for r in rows))
    check('blank name', sum(not r['Name'] for r in rows))
    check('blank NIK', sum(not r['NIK'] for r in rows))
    niks = [r['NIK'].casefold() for r in rows if r['NIK']]
    check('duplicate NIK', len(niks) - len(set(niks)))
    for col in [*QUARTERS, *RATINGS]:
        check(f'{col} is not a number from 1 to 5', sum(r[col] != '' and not is_score(r[col]) for r in rows))
    for col, rating in RATINGS.items():
        check(f'{col} without {rating}', sum(r[col] != '' and r[rating] == '' for r in rows))
        check(f'{rating} without {col}', sum(r[col] == '' and r[rating] != '' for r in rows))
        check(f'{rating} disagrees with {col}',
              sum(is_score(r[col]) and r[rating] != '' and r[rating][0] != grade(float(r[col])) for r in rows))
    return found

def main():
    with open(sys.argv[1], encoding='utf-8-sig', newline='') as f:
        reader = csv.DictReader(f)
        # A cell of only spaces is a blank, not a value.
        rows = [{k: v.strip() if isinstance(v, str) else v for k, v in r.items()} for r in reader]
        header = reader.fieldnames or []
    found = problems(header, rows)
    if found:
        sys.exit('Nothing written. ' + '; '.join(found))

    dst = 'pa-2025-employees.csv'
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', dst)
    with open(out, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=COLS, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)
    print(dst, len(rows), 'rows')

main()
