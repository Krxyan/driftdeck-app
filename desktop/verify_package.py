"""Check the unpacked Windows distribution against the current checkout.

The default release check requires an independently provided publisher
thumbprint on Windows. Use --review only for local development artifacts.
"""
import argparse
import hashlib
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
FILES = (
    'Driftdeck.exe', 'Driftdeck.html', 'Microsoft.Web.WebView2.Core.dll',
    'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll',
    'LICENSE.txt', 'NOTICE.txt', 'Lucide.txt', 'geist.txt', 'newsreader.txt',
)


def verify(folder, review, publisher):
    subprocess.run([sys.executable, str(ROOT / 'build.py'), '--check'], check=True)
    for name in FILES:
        path = folder / name
        if not path.is_file() or path.is_symlink():
            raise SystemExit(f'Missing or linked package file {name}')
        print(hashlib.sha256(path.read_bytes()).hexdigest(), name)
    html = (ROOT / 'index.html').read_bytes()
    exe = (folder / 'Driftdeck.exe').read_bytes()
    if html != (folder / 'Driftdeck.html').read_bytes() or html not in exe:
        raise SystemExit('Mismatched offline bundle')
    if (ROOT / 'desktop' / 'allow.txt').read_bytes() not in exe:
        raise SystemExit('Mismatched external link policy')
    if review:
        print('Development package only. Signature verification skipped.')
        return
    if sys.platform != 'win32' or not re.fullmatch('[A-Fa-f0-9]{40}', publisher or ''):
        raise SystemExit('Release blocked. Windows and a trusted publisher thumbprint are required.')
    shell = Path(os.environ['SystemRoot']) / 'System32/WindowsPowerShell/v1.0/powershell.exe'
    # Keep the file path and certificate identifier out of the command text.
    command = """
    $ErrorActionPreference = 'Stop'
    $signature = Get-AuthenticodeSignature -LiteralPath $env:DRIFTDECK_EXE
    if ($signature.Status -ne 'Valid' -or
        $signature.SignerCertificate.Thumbprint -ne $env:DRIFTDECK_SIGNER -or
        $null -eq $signature.TimeStamperCertificate) { exit 1 }
    """
    subprocess.run([str(shell), '-NoProfile', '-NonInteractive', '-Command', command],
                   env=dict(os.environ, DRIFTDECK_EXE=str(folder / 'Driftdeck.exe'),
                            DRIFTDECK_SIGNER=publisher), check=True)
    print('Publisher and timestamp check passed. Verify the full package and runtime separately.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--review', action='store_true')
    parser.add_argument('--publisher')
    args = parser.parse_args()
    verify(args.folder.resolve(), args.review, args.publisher)
