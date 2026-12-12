"""Build the native-only sample from the design source without npm or Next."""
import json
import platform
import plistlib
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "platforms" / "apple"


def binding(tokens, path, seen=()):
    if path in seen:
        raise ValueError(f"Circular token {path}")
    value = tokens
    for part in path.split("."):
        value = value[part]
    value = value["$value"]
    if isinstance(value, str) and value.startswith("{"):
        return binding(tokens, value[1:-1], (*seen, path))
    return value


def theme(tokens):
    def points(path):
        value = binding(tokens, path)
        if not value.endswith("px") or not value[:-2].isdigit():
            raise ValueError(f"Expected whole logical pixels in {path}")
        return int(value[:-2])

    def color(path):
        value = binding(tokens, path)
        if len(value) != 7 or value[0] != "#":
            raise ValueError(f"Expected RGB in {path}")
        red, green, blue = [int(value[i:i+2],16)/255 for i in [1,3,5]]
        return f"red: {red}, green: {green}, blue: {blue}"

    return f"""import SwiftUI
enum Theme {{
    static let gap: CGFloat = {points("semantic.space.component.md")}
    static let inset: CGFloat = {points("semantic.space.component.lg")}
    static let title: CGFloat = {points("primitive.fontSize.2xl")}
    static let brand = Color(.sRGB, {color("semantic.color.brand.default")})
}}
"""


def compile_app(target, folder, tokens):
    mobile = target == "ios"
    sdk = "iphonesimulator" if mobile else "macosx"
    triple = "ios17.0-simulator" if mobile else "macos14.0"
    arch = platform.machine()
    app = folder / target / "Starter.app"
    base = app if mobile else app / "Contents"
    binary = base if mobile else base / "MacOS"
    binary.mkdir(parents=True)
    generated = folder / target / "Theme.swift"
    generated.write_text(theme(tokens))
    sdk_root = subprocess.check_output(["xcrun","--sdk",sdk,"--show-sdk-path"],text=True).strip()
    subprocess.run(["xcrun","--sdk",sdk,"swiftc","-parse-as-library","-warnings-as-errors",
                    "-sdk",sdk_root,"-target",f"{arch}-apple-{triple}", str(generated),
                    *map(str, sorted(SOURCE.glob("*.swift"))),"-o",str(binary/"Starter")],check=True)
    details = dict(CFBundleName="Starter",CFBundleIdentifier="dev.example.starter",
                   CFBundleExecutable="Starter",CFBundlePackageType="APPL",
                   CFBundleVersion="1",CFBundleShortVersionString="1.0")
    if mobile:
        details.update(UIDeviceFamily=[1,2],UILaunchScreen={},MinimumOSVersion="17.0")
    (base/"Info.plist").write_bytes(plistlib.dumps(details))
    subprocess.run(["codesign","--sign","-",str(app)], check=True)
    subprocess.run(["codesign","--verify",str(app)], check=True)
    print("Built", target, app)


def verify(tokens, targets):
    import copy
    changed = copy.deepcopy(tokens)
    changed["semantic"]["space"]["component"]["md"]["$value"] = "33px"
    if theme(changed) == theme(tokens):
        raise AssertionError("Native spacing did not follow the design source")
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        for target in targets:
            compile_app(target,root,tokens)
        subprocess.run(["xcrun","swiftc","-warnings-as-errors","-parse-as-library",
                        str(SOURCE/"Feedback.swift"),str(SOURCE/"Tests"/"Journey.swift"),
                        "-o", str(root/"journey")],check=True)
        subprocess.run([str(root/"journey")],check=True)


if __name__ == "__main__":
    graph = json.loads((ROOT/"design/tokens/tokens.json").read_text())
    if sys.argv[1:] == ["verify"]:
        selected = ROOT/"profile.txt"
        profile = selected.read_text().strip() if selected.exists() else "combined"
        verify(graph, ["macos","ios"] if profile=="combined" else [profile])
    elif sys.argv[1:] in (["ios"], ["macos"]):
        profile = ROOT/"profile.txt"
        if profile.exists() and profile.read_text().strip() not in ("combined",sys.argv[1]):
            raise SystemExit("Target outside selected profile")
        compile_app(sys.argv[1],ROOT/".build",graph)
    else:
        raise SystemExit("Choose ios, macos or verify")
