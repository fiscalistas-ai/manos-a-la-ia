"""Empaqueta E01/E02 con fuentes rastreadas intactas. Solo usa Python 3 estándar."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
CONFIG = {
    '01': {'directory': '01-dashboard', 'html': 'dashboard-ejemplo.html', 'excel': ['movimientos.xlsx'],
           'prompts': ['01-claude-construccion.md', '02-claude-margen.md', '03-chatgpt-auditoria-excel.md', '04-chatgpt-auditoria-html.md', '05-evolucion-dashboard-reutilizable.md'],
           'title': 'Dashboard ejecutivo con IA',
           'provenance': 'El HTML publicado es el ejemplo preparado durante ensayos previos; no se afirma que corresponda al archivo producido durante la transmisión. Se conserva intacto como respaldo del ensayo.'},
    '02': {'directory': '02-dashboard-reutilizable', 'html': 'dashboard-reutilizable.html', 'excel': ['movimientos-nuevos.xlsx', 'movimientos-invalidos.xlsx'],
           'prompts': ['01-claude-construccion.md', '02-claude-pruebas.md', '03-chatgpt-auditoria-excel.md', '04-chatgpt-auditoria-aplicacion.md', '05-correccion-opcional.md'],
           'title': 'Dashboard reutilizable con IA',
           'provenance': 'El HTML reutilizable v4 corresponde a la sesión en vivo y se conserva íntegro. La validación del ensayo previo no se transfiere automáticamente a esta versión.'},
}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def make(ep, output):
    config = CONFIG[ep]
    prefix = f"episodios/{config['directory']}/"
    tracked = set(subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().strip('\0').split('\0'))
    allowed = {'README.md', 'VALIDACION.md', config['html'], *config['excel'], *('prompts/' + p for p in config['prompts'])}
    actual = {p[len(prefix):] for p in tracked if p.startswith(prefix)}
    if actual != allowed:
        raise SystemExit(f'Revisar inventario E{ep}: {sorted(actual ^ allowed)}')
    sources = {}
    def source(path):
        if path not in tracked:
            raise SystemExit(f'Fuente no rastreada: {path}')
        data = (ROOT / path).read_bytes()
        candidates = [data]
        if path.endswith('.xlsx'):
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                if archive.testzip() is not None:
                    raise SystemExit(f'CRC inválido: {path}')
                if any('externalLinks/' in p or 'vbaProject' in p for p in archive.namelist()):
                    raise SystemExit(f'Revisar vínculos o macros: {path}')
                candidates += [archive.read(p) for p in archive.namelist()]
        for content in candidates:
            if re.search(rb'gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----', content):
                raise SystemExit(f'Posible credencial: {path}')
        sources[path] = sha(data)
        return data
    lab = {'laboratorio/' + p: source(prefix + p) for p in config['excel']}
    prompts = {'prompts/' + p: source(prefix + 'prompts/' + p) for p in config['prompts']}
    app = {'aplicacion/' + config['html']: source(prefix + config['html'])}
    base = {}
    if ep == '02':
        lab['laboratorio/movimientos.xlsx'] = source('episodios/01-dashboard/movimientos.xlsx')
        base['base-e01/dashboard-ejemplo.html'] = source('episodios/01-dashboard/dashboard-ejemplo.html')
    reference = source(prefix + 'VALIDACION.md')
    guide = source(prefix + 'README.md').decode('utf-8')
    replacements = {'VALIDACION.md': 'respuestas-referencia/VALIDACION.md', config['html']: 'aplicacion/' + config['html']}
    replacements.update({p:'laboratorio/' + p for p in config['excel']})
    if ep == '02':
        replacements.update({'../01-dashboard/movimientos.xlsx':'laboratorio/movimientos.xlsx', '../01-dashboard/dashboard-ejemplo.html':'base-e01/dashboard-ejemplo.html'})
    for old, new in replacements.items():
        guide = guide.replace('](' + old + ')', '](' + new + ')')
    guide = guide.replace('](../../docs/PUBLICAR_EPISODIOS.md)', '](https://github.com/fiscalistas-ai/manos-a-la-ia/blob/e' + ep + '-v1.0.0/docs/PUBLICAR_EPISODIOS.md)')
    license_text = (ROOT / 'README.md').read_text(encoding='utf-8').split('## Licencia', 1)[1].strip()
    intro = f"# Manos a la IA #{ep} - {config['title']}\n\nDatos ficticios para práctica educativa.\n\n"
    safety = ('## Auditoría independiente\n\nTrabaja en una carpeta nueva. Para el Prompt 3 adjunta únicamente '
              + ('el Excel de laboratorio/' if ep == '01' else 'los dos Excel válidos de laboratorio/ (movimientos.xlsx y movimientos-nuevos.xlsx)')
              + '. No adjuntes el kit completo, el HTML ni respuestas de referencia. Consulta las referencias solo al terminar.\n\n')
    provenance = '## Aplicación original publicada\n\n' + config['provenance'] + '\n\n'
    if ep == '01':
        provenance += 'Abre aplicacion/dashboard-ejemplo.html en tu navegador. El HTML original solicita fuentes a Google Fonts; no se modifica esa dependencia ni se promete aislamiento de red.\n\n'
    else:
        provenance += 'Abre aplicacion/dashboard-reutilizable.html en Chrome o Edge actualizado. No requiere servidor. El Excel inválido es una entrada deliberada de prueba y no debe corregirse.\n\n'
    packages = []
    for suffix, payload, usage in [
        ('Laboratorio', lab, 'Archivos Excel de práctica; sin HTML ni respuestas de referencia.'),
        ('Prompts', prompts, 'Cinco prompts originales. Descarga el laboratorio por separado.'),
        ('Aplicacion_HTML', app, 'Aplicación HTML original publicada; descarga los datos de práctica por separado.')]:
        files = dict(payload)
        files['README.md'] = (intro + safety + usage + '\n\n' + (provenance if suffix == 'Aplicacion_HTML' else '') + '## Licencia\n\n' + license_text + '\n').encode()
        packages.append((f'E{ep}_{suffix}.zip', files))
    kit = {**lab, **prompts, **app, **base, 'respuestas-referencia/VALIDACION.md': reference, 'GUIA_EPISODIO.md': guide.encode()}
    contents = '## Contenido\n\n- [Laboratorio](laboratorio/): Excel originales de práctica.\n- [Prompts](prompts/): instrucciones originales.\n- [Aplicación](aplicacion/): HTML intacto.\n- [Guía del episodio](GUIA_EPISODIO.md).\n- [Respuestas y limitaciones](respuestas-referencia/VALIDACION.md): solo al final.\n'
    if ep == '02':
        contents += '- [Base de E01](base-e01/dashboard-ejemplo.html): HTML original necesario para construir la evolución con el Prompt 1; no adjuntarlo a la auditoría ciega del Prompt 3.\n'
    kit['README.md'] = (intro + safety + provenance + contents + '\n## Licencia\n\n' + license_text + '\n').encode()
    packages.append((f'E{ep}_Kit_Completo.zip', kit))
    output.mkdir(parents=True, exist_ok=True)
    for name in [n for n, _ in packages] + ['SHA256SUMS.txt', 'MANIFIESTO.json']:
        if (output / name).exists():
            raise SystemExit(f'No se sobrescribe: {output / name}')
    results = []
    for name, files in packages:
        archive_path = output / name
        with zipfile.ZipFile(archive_path, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for path, data in sorted(files.items()):
                entry = zipfile.ZipInfo(f'E{ep}/' + path, date_time=(2026, 12, 8, 0, 0, 0))
                entry.compress_type = zipfile.ZIP_DEFLATED
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, data)
        with zipfile.ZipFile(archive_path) as archive:
            assert archive.testzip() is None
            assert len(archive.namelist()) == len(set(archive.namelist())) == len(files)
            for path, data in files.items():
                assert archive.read(f'E{ep}/' + path) == data
            if name.endswith('_Laboratorio.zip'):
                assert not any(p.endswith('.html') or 'VALIDACION' in p or 'respuestas-referencia' in p for p in archive.namelist())
        results.append({'name':name, 'sha256':sha(archive_path.read_bytes()), 'bytes':archive_path.stat().st_size,
                        'files':len(files), 'entries':{f'E{ep}/' + p:sha(b) for p,b in sorted(files.items())}})
    (output/'SHA256SUMS.txt').write_text(''.join(f"{p['sha256']}  {p['name']}\n" for p in results),encoding='utf-8')
    (output/'MANIFIESTO.json').write_text(json.dumps({'episode':ep,'source_commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT).decode().strip(), 'sources':sources, 'packages':results},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps([{k:v for k,v in p.items() if k != 'entries'} for p in results],indent=2))

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--episode', required=True, choices=CONFIG)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    make(args.episode, args.output)
