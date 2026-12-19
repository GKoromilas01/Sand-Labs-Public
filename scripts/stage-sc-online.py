#!/usr/bin/env python3
"""Stage only the approved playable runtime in a full existing Sand Labs Pages artifact."""
import hashlib, json, pathlib, re, shutil, stat, sys, zipfile, datetime

site=pathlib.Path(sys.argv[1]).resolve(); archive=pathlib.Path(sys.argv[2]).resolve()
release=json.loads(pathlib.Path(sys.argv[3]).read_text())
version=release["version"]
if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+",version) or release["tag"]!="playtest-v"+version:
    raise SystemExit("Unapproved or invalid version")
def sha(p):
    with p.open("rb") as f: return hashlib.file_digest(f,"sha256").hexdigest()
if sha(archive)!=release["zip_sha256"]: raise SystemExit("Release ZIP SHA-256 mismatch")
wrapper=site/"apps/shattered-crowns/index.html"
catalog=site/"projects.json"
hub=site/"index.html"
preview=site/"previews/shattered-crowns-0.83"
for file in [wrapper,catalog,hub,preview/"index.html"]:
    if not file.is_file(): raise SystemExit("Missing original Sand Labs file: "+str(file))
# Stage separately before replacing the old preview. No archive docs, source templates or private handoff.
tmp=site/"previews/.sc-stage"
if tmp.exists(): raise SystemExit("Unexpected staging path")
tmp.mkdir()
seen=set(); total=0
with zipfile.ZipFile(archive) as z:
    for info in z.infolist():
        parts=pathlib.PurePosixPath(info.filename).parts
        if not parts or parts[0]!="Shattered-Crowns" or len(parts)<2: continue
        rel=parts[1:]
        if any(s in (".","..") or s.startswith(".") or "\\" in s for s in rel):
            raise SystemExit("Unsafe ZIP path")
        if rel!=("index.html",) and rel[0] not in ("assets","media","data"): continue
        if "source" in rel or rel[0]=="assets" and len(rel)>1 and rel[1]=="cinematic-review": continue
        if info.is_dir(): continue
        if stat.S_ISLNK(info.external_attr>>16) or rel in seen: raise SystemExit("Unsafe ZIP entry")
        seen.add(rel); total+=info.file_size
        if total>850_000_000: raise SystemExit("Game payload exceeds safe Pages size")
        dest=tmp.joinpath(*rel);dest.parent.mkdir(parents=True,exist_ok=True)
        with z.open(info) as src,dest.open("xb") as dst: shutil.copyfileobj(src,dst,1024*1024)
if not (tmp/"index.html").is_file() or sha(tmp/"index.html")!=release["index_sha256"]:
    raise SystemExit("Approved game HTML hash mismatch")
for directory in ("assets","media","data"):
    if not (tmp/directory).is_dir(): raise SystemExit("Missing runtime directory: "+directory)
shutil.rmtree(preview);tmp.rename(preview)
# Same path and origin preserve browser storage; remove obsolete wrapper presentation CSS that hides native controls.
text=wrapper.read_text()
text,n=re.subn(r'(src="\.\./\.\./previews/shattered-crowns-0\.83/index\.html\?v=)[^"]+',r'\g<1>'+version,text)
if n!=1: raise SystemExit("Unexpected game wrapper")
text=text.replace('<script defer src="presentation-ui.js?v=1"></script>','')
text=text.replace("<title>Shattered Crowns — Sand Labs</title>", f"<title>Shattered Crowns {version} — Sand Labs</title>")
text=text.replace('iframe{visibility:hidden;', 'iframe{visibility:visible;')
wrapper.write_text(text)
data=json.loads(catalog.read_text())
game=next(p for p in data["projects"] if p["id"]=="sc")
game["version"]=version; game["main"]["t"]="Shattered Crowns "+version
game["main"]["d"]=datetime.date.today().strftime("%d %b %Y")
game["main"]["u"]="apps/shattered-crowns/index.html?v="+version+"&account=1&focus=1"
game["next"]="Owner-approved playable preview. Browser saves remain on this origin."
catalog.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
text=hub.read_text()
text,n=re.subn(r'(<script id="project-data" type="application/json">).*?(</script>)',lambda m:m[1]+json.dumps(data,ensure_ascii=False).replace("<","\\u003c")+m[2],text,count=1,flags=re.S)
if n!=1: raise SystemExit("Missing embedded project registry")
hub.write_text(text)
(preview/"release-info.json").write_text(json.dumps({"version":version,"commit":release["commit"],"index_sha256":release["index_sha256"]},indent=2)+"\n")
# Refresh public deployment manifest; leave unrelated files unmodified.
manifest=site/"RELEASE-MANIFEST.json"; old=json.loads(manifest.read_text())
old["date"]=datetime.date.today().isoformat()
old["shatteredCrownsVersion"]=version
old["files"]=[{"path":p.relative_to(site).as_posix(),"sha256":sha(p),"bytes":p.stat().st_size}for p in sorted(site.rglob("*"))if p.is_file()and p!=manifest]
manifest.write_text(json.dumps(old,ensure_ascii=False,indent=2)+"\n")
size=sum(p.stat().st_size for p in site.rglob("*") if p.is_file())
if size>=950_000_000: raise SystemExit("Staged full site exceeds 950 MB; keep previous deployment")
print(f"Verified Shattered Crowns {version}: {len(seen)} runtime files; Pages artifact {size} bytes; exact HTML SHA-256 {release['index_sha256']}")
