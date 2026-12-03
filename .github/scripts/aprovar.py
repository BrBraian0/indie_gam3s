"""Le a issue aprovada e adiciona o jogo ou mod ao games.js / mods.js.
O texto da issue e tratado como dado: nada dele e executado."""
import json, os, re, sys, urllib.request, unicodedata

ev = json.load(open(os.environ["GITHUB_EVENT_PATH_FILE"], encoding="utf-8"))
issue = ev["issue"]
labels = {l["name"] for l in issue.get("labels", [])}
body = issue.get("body") or ""
num = issue["number"]

def out(changed):
    with open(os.environ["GITHUB_OUTPUT"], "a") as f:
        f.write("changed=%s\n" % ("true" if changed else "false"))

def fail(msg):
    open("/tmp/resposta.txt", "w", encoding="utf-8").write("Não foi possível adicionar ao site: " + msg)
    out(False); sys.exit(0)

def slug(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

secs = {}
for m in re.finditer(r"^### (.+?)\n\n(.*?)(?=^### |\Z)", body + "\n", re.S | re.M):
    secs[m.group(1).strip()] = m.group(2).strip()

def val(*names):
    for n in names:
        for k, v in secs.items():
            if k.lower().startswith(n.lower()):
                return "" if v == "_No response_" else v
    return ""

def checked(*names):
    t = val(*names)
    return re.findall(r"^- \[[xX]\] (.+)$", t, re.M)

def first_url(t, exts=None):
    for u in re.findall(r"https://[^\s)\"'>]+", t):
        if exts is None or re.search(exts, u, re.I) or "user-attachments" in u:
            return u
    return ""

def http(u):
    return u if re.match(r"^https?://", u or "", re.I) else ""

def tags(t):
    return [x.strip() for x in re.split(r"[,;]", t) if x.strip()][:8]

def get_cover(t, ident):
    u = first_url(t)
    if not u or not re.match(r"^https://(github\.com/user-attachments/|user-images\.githubusercontent\.com/|private-user-images\.githubusercontent\.com/)", u):
        return ""
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "indie-spotlight"}), timeout=30)
        data = r.read(6_000_001)
        ct = r.headers.get("Content-Type", "")
    except Exception:
        return ""
    ext = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif"}.get(ct.split(";")[0])
    if not ext or len(data) > 6_000_000:
        return ""
    os.makedirs("img", exist_ok=True)
    path = "img/%s.%s" % (ident, ext)
    open(path, "wb").write(data)
    return path

def append(fname, entry):
    s = open(fname, encoding="utf-8").read()
    i = s.rindex("];")
    head = s[:i].rstrip()
    live = "\n".join(l for l in head.split("\n") if not l.strip().startswith("//"))
    has = "{" in live.split("=", 1)[-1]
    block = json.dumps(entry, ensure_ascii=False, indent=2)
    block = "\n".join("  " + l for l in block.split("\n"))
    sep = ",\n" if has else "\n"
    open(fname, "w", encoding="utf-8").write(head + sep + block + "\n" + s[i:])

if "mod" in labels:
    kind, fname = "mod", "mods.js"
elif "jogo" in labels:
    kind, fname = "jogo", "games.js"
else:
    fail("a issue não tem a etiqueta 'jogo' nem 'mod'.")

titulo = val("Nome do mod", "Título do jogo")
if not titulo:
    fail("faltou o título.")
ident = slug(titulo)
if ident in re.sub(r"[^a-z0-9\-\n]", "", open(fname, encoding="utf-8").read().lower()) and re.search(
        r'"id"\s*:\s*"%s"' % re.escape(ident), open(fname, encoding="utf-8").read()):
    fail("já existe um item com esse nome.")

if kind == "mod":
    arq = first_url(val("Arquivo do mod"), r"\.zip")
    link = http(val("Link da página"))
    if not arq and not link:
        fail("o mod precisa de um link da página ou de um arquivo .zip.")
    entry = {"id": ident, "titulo": titulo, "jogo": val("Jogo do mod"), "autor": val("Autor"),
             "versao": val("Versão do mod"), "loader": val("Requisitos"), "categoria": val("Categoria"),
             "descricao": val("Descrição curta"), "instalar": val("Como instalar"),
             "link": link, "arquivo": arq, "tags": tags(val("Tags")),
             "cor1": "#ef4444", "cor2": "#3b82f6", "emoji": "🧩"}
else:
    link = http(val("Link do jogo"))
    if not link:
        fail("faltou o link do jogo.")
    entry = {"id": ident, "titulo": titulo, "dev": val("Nome do dev"), "generos": checked("Gêneros"),
             "plataformas": checked("Plataformas"), "ano": int(val("Ano")) if val("Ano").isdigit() else None,
             "status": val("Status"), "descricao": val("Descrição curta"), "tags": tags(val("Tags")),
             "link": link, "jogar": http(val("Link para jogar")),
             "cor1": "#ef4444", "cor2": "#3b82f6", "emoji": "🎮"}

cover = get_cover(val("Capa"), ident)
if cover:
    entry["capa"] = cover
entry = {k: v for k, v in entry.items() if v not in ("", [], None)}
append(fname, entry)
open("/tmp/resposta.txt", "w", encoding="utf-8").write(
    "Aprovado! Seu %s entrou na vitrine. Pode levar cerca de 1 a 2 minutos para aparecer no site: https://brbraian0.github.io/indie_gam3s/" % ("mod" if kind == "mod" else "jogo"))
out(True)
