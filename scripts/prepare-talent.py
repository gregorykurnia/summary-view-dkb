"""Trim the client's talent mapping workbook to the columns the site needs.

Usage: python3 -I scripts/prepare-talent.py "<Rekap Talent Mapping 2026.xlsx>"
Reads the sheet "Data Talent Mapping 2026" (one row per employee per semester) and writes
data/talent-mapping-2026.csv. Reporting lines are dropped: the site does not show them.

Skill and Will are High or Low; "0" (not rated) is written as an empty value.
NIKs are matched to data/pa-2026-employees.csv: when the workbook's NIK is missing from the
PA export or belongs to someone else, and the name matches exactly one PA employee, that
employee's NIK is used. Every change is printed so it can be checked with the client.
Needs only the standard library (no openpyxl).
"""
import csv, os, re, sys, zipfile
import xml.etree.ElementTree as ET

SHEET = 'Data Talent Mapping 2026'
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
REL_NS = '{http://schemas.openxmlformats.org/package/2006/relationships}'
OUT_COLS = ['NIK', 'Name', 'Semester', 'Function', 'Division', 'Team', 'Skill', 'Will']

data = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')


def read_sheet(path, name):
    """Rows of one sheet as lists of strings (stdlib xlsx reader)."""
    z = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS):
            shared.append(''.join(t.text or '' for t in si.iter(f"{{{NS['m']}}}t")))
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rid = next(s.get(f"{{{NS['r']}}}id") for s in wb.find('m:sheets', NS) if s.get('name') == name)
    rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    target = next(r.get('Target') for r in rels.iter(f'{REL_NS}Relationship') if r.get('Id') == rid)
    target = target.lstrip('/') if target.startswith('/') else 'xl/' + target
    rows = []
    for row in ET.fromstring(z.read(target)).find('m:sheetData', NS):
        cells = {}
        for c in row:
            col = re.match(r'[A-Z]+', c.get('r')).group()
            idx = 0
            for ch in col:
                idx = idx * 26 + ord(ch) - 64
            t, v = c.get('t'), c.find('m:v', NS)
            if t == 's':
                val = shared[int(v.text)]
            elif t == 'inlineStr':
                val = ''.join(x.text or '' for x in c.iter(f"{{{NS['m']}}}t"))
            else:
                val = v.text if v is not None and v.text else ''
                if re.fullmatch(r'-?\d+\.0', val):
                    val = val[:-2]
            cells[idx - 1] = val.strip()
        rows.append([cells.get(i, '') for i in range(max(cells) + 1)] if cells else [])
    return rows


def norm(s):
    return re.sub(r'\s+', ' ', s).strip().lower()


rows = read_sheet(sys.argv[1], SHEET)
start = next(i for i, r in enumerate(rows) if r and r[0] == 'NIK')
header, body = rows[start], [r for r in rows[start + 1:] if r and r[0]]
col = {}
for i, h in enumerate(header):
    col.setdefault(h, i)  # "Report to" repeats; only the first is kept, and not used

with open(os.path.join(data, 'pa-2026-employees.csv'), encoding='utf-8') as f:
    pa = list(csv.DictReader(f))
pa_name = {p['NIK']: norm(p['Name']) for p in pa}
by_name = {}
for p in pa:
    by_name.setdefault(norm(p['Name']), []).append(p['NIK'])

out, seen = [], set()
for r in body:
    get = lambda h: r[col[h]] if col[h] < len(r) else ''
    nik, name = get('NIK'), get('Nama')
    if pa_name.get(nik) != norm(name) and len(by_name.get(norm(name), [])) == 1:
        fixed = by_name[norm(name)][0]
        print(f'NIK fixed: {name} {get("SEMESTER")} {nik} -> {fixed}')
        nik = fixed
    elif nik not in pa_name:
        print(f'Not in PA export: {name} ({nik}) {get("SEMESTER")}')
    key = (nik, get('SEMESTER'))
    if key in seen:
        raise SystemExit(f'Duplicate row for {name} ({nik}) in {get("SEMESTER")}')
    seen.add(key)
    level = lambda v: v if v in ('High', 'Low') else ''
    skill, will = level(get('Skill')), level(get('Will'))
    if bool(skill) != bool(will):
        raise SystemExit(f'Only one of Skill/Will for {name} ({nik}) {get("SEMESTER")}')
    out.append({
        'NIK': nik, 'Name': name, 'Semester': get('SEMESTER'),
        'Function': 'Core' if get('FUNCTION').upper() == 'CORE' else 'Support',
        'Division': get('Division'), 'Team': get('Team'), 'Skill': skill, 'Will': will,
    })

with open(os.path.join(data, 'talent-mapping-2026.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=OUT_COLS)
    w.writeheader()
    w.writerows(out)
print('talent-mapping-2026.csv', len(out), 'rows')
