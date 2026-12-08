"""Paquetes E03 a partir de archivos rastreados, sin modificar las fuentes (Python 3)."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
EP = 'episodios/03-conciliador-cfdi/'
BASE = 'E03/'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    names = ['E03_Laboratorio.zip', 'E03_Prompts.zip', 'E03_Conciliador_Respaldo.zip', 'E03_Kit_Completo.zip']
    for name in names + ['SHA256SUMS.txt', 'MANIFIESTO.json']:
        if (args.output / name).exists():
            raise SystemExit(f'No se sobrescribe: {args.output / name}')
    tracked = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
    groups = {key: {} for key in ['laboratorio', 'prompts', 'conciliador-respaldo']}
    common = {}
    suspicious = re.compile(r'gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----')
    inventory = []
    for path in tracked:
        if not path.startswith(EP):
            continue
        relative = path[len(EP):]
        data = (ROOT / path).read_bytes()
        if suspicious.search(data.decode('utf-8', errors='ignore')):
            raise SystemExit(f'Posible credencial: {path}')
        if relative in ['REGLAS_DE_CONCILIACION.md', 'ALCANCE_Y_LIMITACIONES.md']:
            common[relative] = data
        elif relative.split('/')[0] in groups:
            group = relative.split('/')[0]
            if re.search(r'(^|/)(\.env.*|\.git|node_modules|__pycache__|pruebas|privad[^/]*|control[^/]*)(/|$)|\.(tmp|log|bak|pyc|pem|key)$', relative, re.I):
                raise SystemExit(f'Archivo no autorizado: {path}')
            groups[group][relative] = data
        elif relative not in ['README.md', 'VALIDACION.md', '.gitattributes']:
            raise SystemExit(f'Revisar nuevo archivo antes de publicar: {path}')
        inventory.append({'source': path, 'sha256': sha(data)})
    assert len([p for p in groups['laboratorio'] if p.startswith('laboratorio/Caso_Principal/')]) == 71
    assert len([p for p in groups['laboratorio'] if p.startswith('laboratorio/Caso_Alternativo/')]) == 15
    assert len(groups['prompts']) == 9
    pdf = groups['laboratorio']['laboratorio/Estado_de_cuenta_Mayo_2026.pdf']
    assert sha(pdf) == '4cc565afd41a1d31c0bcf96e6e709917742770221bf74ca8416a2fcb322483a8'
    # Revisión recursiva: los ZIP originales solo pueden contener copias idénticas de los casos.
    for path, data in groups['laboratorio'].items():
        if not path.endswith('.zip'):
            continue
        case = Path(path).stem
        expected = {p[len('laboratorio/' + case + '/'):]: b for p, b in groups['laboratorio'].items() if p.startswith('laboratorio/' + case + '/')}
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            assert archive.testzip() is None, path
            actual = {}
            for entry in archive.infolist():
                if entry.is_dir():
                    continue
                name = entry.filename
                if name.startswith(case + '/'):
                    name = name[len(case) + 1:]
                assert name not in actual and '..' not in Path(name).parts, entry.filename
                actual[name] = archive.read(entry)
            assert actual == expected, f'ZIP anidado distinto de las fuentes: {path}'
    license_text = (ROOT / 'README.md').read_text(encoding='utf-8').split('## Licencia', 1)[1].strip()
    intro = '# Manos a la IA #03 - Conciliador CFDI y bancos\n\nDatos sintéticos, sin validez fiscal.\n\n'
    safety = ('## Construcción y auditoría independiente\n\n'
              'Trabaja en una carpeta nueva. Para el Prompt 03 adjunta únicamente el PDF y Caso_Principal.zip de laboratorio/Paquetes_para_adjuntar/. '
              'No adjuntes el kit completo, respuestas de referencia ni la aplicación de respaldo. '
              'Los casos inválidos son entradas de prueba deliberadas; no son documentos de producción.\n\n')
    guide = ('## Contenido\n\n- laboratorio/: PDF, XML sintéticos y paquetes originales para adjuntar.\n'
             '- prompts/: nueve prompts originales.\n- conciliador-respaldo/: versión de respaldo preparada antes de la sesión; no es la aplicación construida en vivo. '
             'Extrae todo el ZIP y ejecuta conciliador-respaldo/INICIAR_WINDOWS.bat, o abre conciliador-respaldo/Aplicacion/index.html.\n'
             '- respuestas-referencia/VALIDACION.md: consultar solo al terminar la auditoría.\n\n')
    packages = []
    for name, group in zip(names[:3], groups):
        payload = dict(common)
        payload.update(groups[group])
        text = intro + safety + f'Este paquete contiene {group}/ y las reglas y limitaciones públicas.\n\n'
        if group == 'conciliador-respaldo':
            text += '## Versión de respaldo\n\nPreparada antes de la sesión. No es la aplicación construida en vivo. Extrae todo el ZIP y sigue conciliador-respaldo/README.md.\n\n'
        payload['README.md'] = (text + '## Licencia\n\n' + license_text + '\n').encode()
        packages.append((name, payload))
    kit = dict(common)
    for group in groups.values():
        kit.update(group)
    reference = (ROOT / EP / 'VALIDACION.md').read_text(encoding='utf-8')
    reference = reference.replace('](laboratorio/', '](../laboratorio/').replace('](conciliador-respaldo/)', '](../conciliador-respaldo/)').replace('](ALCANCE_Y_LIMITACIONES.md)', '](../ALCANCE_Y_LIMITACIONES.md)')
    kit['respuestas-referencia/VALIDACION.md'] = reference.encode()
    episode = (ROOT / EP / 'README.md').read_text(encoding='utf-8').replace('](VALIDACION.md)', '](respuestas-referencia/VALIDACION.md)')
    episode = episode.replace('](../../docs/PUBLICAR_EPISODIOS.md)', '](https://github.com/fiscalistas-ai/manos-a-la-ia/blob/e03-v1.0.0/docs/PUBLICAR_EPISODIOS.md)')
    kit['GUIA_EPISODIO.md'] = episode.encode()
    kit['README.md'] = (intro + safety + guide + '## Licencia\n\n' + license_text + '\n').encode()
    packages.append((names[3], kit))
    results = []
    for name, payload in packages:
        target = args.output / name
        with zipfile.ZipFile(target, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for path, data in sorted(payload.items()):
                info = zipfile.ZipInfo(BASE + path, date_time=(2026, 12, 8, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                archive.writestr(info, data)
        with zipfile.ZipFile(target) as archive:
            assert archive.testzip() is None
            assert len(archive.namelist()) == len(set(archive.namelist())) == len(payload)
            for path, data in payload.items():
                assert archive.read(BASE + path) == data, path
            if name != names[3]:
                assert not any('VALIDACION.md' in p or 'respuestas-referencia/' in p for p in archive.namelist())
        results.append({'name': name, 'sha256': sha(target.read_bytes()), 'bytes': target.stat().st_size,
                        'files': len(payload), 'entries': {BASE + p: sha(b) for p, b in sorted(payload.items())}})
    (args.output / 'SHA256SUMS.txt').write_text(''.join(f"{r['sha256']}  {r['name']}\n" for r in results), encoding='utf-8')
    (args.output / 'MANIFIESTO.json').write_text(json.dumps({'source_commit': subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT).decode().strip(), 'sources': inventory, 'packages': results}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps([{k:v for k,v in r.items() if k != 'entries'} for r in results], indent=2))

if __name__ == '__main__':
    main()
