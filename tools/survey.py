"""Rebuild optional English nutrient lookup from USDA's CC0 FNDDS 2021-23 data."""
import zipfile,io,csv,json,collections
from pathlib import Path
z=zipfile.ZipFile("tools/survey.zip")
def reader(f):return csv.DictReader(io.TextIOWrapper(z.open(next(i for i in z.namelist() if i.endswith('/'+f+'.csv'))),encoding="utf-8-sig"))
values=collections.defaultdict(dict)
keys=['208','203','205','204','291','307','301','303','306','401']
for row in reader('food_nutrient'):
 k=row['nutrient_id']
 if k in keys:values[row['fdc_id']][k]=float(row['amount'])
foods=[]
for row in reader('food'):
 f=row['fdc_id']; n=values[f]
 if not all(k in n for k in keys[:4]):continue
 foods.append([row['description'],int(f)]+[n.get(k) for k in keys])
print(len(foods))
Path('assets/survey.js').write_text('USDA.push.apply(USDA,'+json.dumps(foods,separators=(',',':'))+');\n')
