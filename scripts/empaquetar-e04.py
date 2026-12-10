"""Distribución pública E04. Python 3 estándar; no importa controles privados ni QA."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import subprocess
import zipfile

ROOT=Path(__file__).resolve().parents[1]
EP=ROOT/'episodios/04-nomina-nominaudit'
def sha(data): return hashlib.sha256(data).hexdigest()

def main(output):
    output.mkdir(parents=True,exist_ok=True)
    sources={}
    for p in EP.rglob('*'):
        if p.is_file():
            relative=p.relative_to(EP).as_posix()
            if relative=='.gitattributes': continue
            assert relative.split('/')[0] in ['laboratorio','prompts','nominaudit-respaldo','presentacion','referencias','README.md','ALCANCE_Y_LIMITACIONES.md'], relative
            assert not any(x in relative.lower() for x in ['control_privado','07_auditoria','conduccion','pruebas_v4','resumen.json','control.csv'])
            sources[relative]=p.read_bytes()
    assert len([p for p in sources if p.startswith('laboratorio/XML/')])==250
    assert len([p for p in sources if p.startswith('laboratorio/Negativos/')])==4
    assert len([p for p in sources if p.startswith('prompts/')])==5
    groups={
        'E04_Laboratorio.zip':{p:b for p,b in sources.items() if p.startswith('laboratorio/')},
        'E04_Prompts.zip':{p:b for p,b in sources.items() if p.startswith('prompts/')},
        'E04_NominAudit_Respaldo.zip':{p:b for p,b in sources.items() if p.startswith('nominaudit-respaldo/')},
        'E04_Kit_Completo.zip':dict(sources),
    }
    for name in list(groups)+['SHA256SUMS.txt','MANIFIESTO.json']:
        if (output/name).exists(): raise SystemExit(f'No se sobrescribe: {output/name}')
    license_text=(ROOT/'README.md').read_text(encoding='utf-8').split('## Licencia',1)[1].strip()
    common=('# Manos a la IA #04 - NominAudit\n\n250 XML sintéticos y cuatro negativos para práctica educativa. '
            'El lote v4 incluye alteraciones técnicas deliberadas; no son CFDI auténticos ni certificados XSD.\n\n'
            'Para el cálculo ciego del Prompt 02 usa únicamente los 250 XML de laboratorio/XML/ en una conversación nueva. '
            'No adjuntes el kit completo, la presentación, el HTML ni referencias. Los negativos se prueban por separado.\n\n'
            'La aplicación suministrada es una versión de respaldo. No se acredita que sea el HTML generado durante la sesión. '
            'Esta distribución no ejecuta nuevas pruebas funcionales ni valida normativa, catálogos, sellos o timbrado.\n\n')
    results=[]
    for name,payload in groups.items():
        if name!='E04_Kit_Completo.zip':
            payload['ALCANCE_Y_LIMITACIONES.md']=sources['ALCANCE_Y_LIMITACIONES.md']
            payload['README.md']=(common+'Este paquete contiene '+name.removeprefix('E04_').removesuffix('.zip')+'. '
                                  'Consulta las instrucciones del episodio en el repositorio.\n\n## Licencia\n\n'+license_text+'\n').encode('utf-8')
        with zipfile.ZipFile(output/name,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            for path,data in sorted(payload.items()):
                info=zipfile.ZipInfo('E04/'+path,date_time=(2026,12,9,0,0,0))
                info.compress_type=zipfile.ZIP_DEFLATED
                info.external_attr=0o100644<<16
                archive.writestr(info,data)
        with zipfile.ZipFile(output/name) as archive:
            assert archive.testzip() is None
            assert len(archive.namelist())==len(set(archive.namelist()))==len(payload)
            for path,data in payload.items(): assert archive.read('E04/'+path)==data
            if name=='E04_Laboratorio.zip':
                assert not any('/referencias/' in p or p.endswith(('.html','.pptx','.csv','.json')) for p in archive.namelist())
        results.append({'name':name,'bytes':(output/name).stat().st_size,'sha256':sha((output/name).read_bytes()),
                        'files':len(payload),'entries':{'E04/'+p:sha(b) for p,b in sorted(payload.items())}})
    (output/'SHA256SUMS.txt').write_bytes(''.join(f"{p['sha256']}  {p['name']}\n" for p in results).encode('utf-8'))
    manifest={'source_commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT).decode().strip(),
              'packages':results,'source_files':{p:sha(b) for p,b in sorted(sources.items())}}
    (output/'MANIFIESTO.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps([{k:v for k,v in p.items() if k!='entries'} for p in results],indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',required=True,type=Path)
    main(parser.parse_args().output)
