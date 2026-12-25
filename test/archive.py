"""Validate Windows and source release ZIPs against SHA256.txt."""
from pathlib import Path
import hashlib
import sys
import zipfile

def verify(directory):
    directory = Path(directory)
    entries = {}
    for line in (directory / 'SHA256.txt').read_text(encoding='ascii').splitlines():
        digest, filename = line.strip().split(maxsplit=1)
        assert filename not in entries, f'duplicate manifest entry: {filename}'
        entries[filename] = digest.lower()
    expected = {'WoTVisionLab-1.3-win64.zip', 'WoTVisionLab-1.3-source.zip'}
    assert set(entries) == expected, 'manifest must list both archives exactly once'
    for filename, digest in entries.items():
        path = directory / filename
        assert hashlib.sha256(path.read_bytes()).hexdigest() == digest, f'bad SHA-256: {filename}'
        prefix = 'WoTVisionLab-source/' if 'source' in filename else 'WoTVisionLab/'
        with zipfile.ZipFile(path) as z:
            names = z.namelist()
            assert z.testzip() is None, f'CRC error in {filename}'
            assert len(names) == len(set(names)), f'duplicate ZIP member in {filename}'
            for name in names:
                assert not name.startswith('/') and '\\' not in name and '..' not in Path(name).parts, f'unsafe ZIP path: {name}'
                assert name.startswith(prefix), f'unexpected ZIP root: {name}'
            for notice in ('Exo2', 'GolosText', 'Lucide', 'WebView2', 'WebView2-ThirdParty'):
                assert prefix + 'notices/' + notice + '.txt' in names
            third_party = z.read(prefix + 'notices/WebView2-ThirdParty.txt')
            assert hashlib.sha256(third_party).hexdigest() == '106423785c5b7eba0a8e61d1837f2132e9c828e20ad530f565d981c1df60dd90', f'WebView2 NuGet NOTICE mismatch: {filename}'
            for member in ('LICENSE','DISCLAIMER.md'):
                assert prefix + member in names
            if 'source' in filename:
                assert b'const catalog = []' in z.read(prefix + 'app/catalog.js')
                for member in ('test/model.cjs','test/storage.cjs','app/storage.js','RELEASE-READINESS.md'):
                    assert prefix + member in names, f'missing release source file: {member}'
                for member in ('native/generate_icon.py', 'docs/ICON-PROVENANCE.md'):
                    assert prefix + member in names, f'missing icon provenance: {member}'
                expected_icon = Path(__file__).resolve().parents[1] / 'native/vision.ico'
                assert z.read(prefix + 'native/vision.ico') == expected_icon.read_bytes(), 'source ZIP icon differs from checked-in asset'
            else:
                html = z.read(prefix + 'WoTVisionLab.html').decode('utf-8').replace('\r\n','\n')
                for member in ('LICENSE','DISCLAIMER.md'):
                    content = z.read(prefix + member).decode('utf-8').replace('\r\n','\n').replace('--','- -')
                    assert f'<!-- {member}\n{content} -->' in html, f'missing complete embedded notice: {member}'
                for blob, label in ((z.read(prefix + 'WoTVisionLab.exe'), 'exe'), (z.read(prefix + 'WebView2Loader.dll'), 'dll')):
                    assert blob[:2] == b'MZ', f'bad DOS header: {label}'
                    offset = int.from_bytes(blob[0x3c:0x40], 'little')
                    assert blob[offset:offset+4] == b'PE\0\0', f'bad PE header: {label}'
                    assert int.from_bytes(blob[offset+4:offset+6], 'little') == 0x8664, f'not x64: {label}'
    print('PASS — SHA-256, CRC, ZIP paths, notices, empty catalog, icon provenance and x64 PE headers')

if __name__ == '__main__':
    verify(sys.argv[1] if len(sys.argv) > 1 else 'dist')
