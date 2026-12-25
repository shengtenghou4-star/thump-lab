from pathlib import Path
import shutil,sys
root=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1])
dest.mkdir(parents=True,exist_ok=True)
for f in ['.hf/README.md','LICENSE','index.html']:
    p=root/f
    assert p.is_file() and not p.is_symlink()
    shutil.copyfile(p,dest/p.name)
