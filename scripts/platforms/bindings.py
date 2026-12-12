"""Portable interchange and native component roles from one token graph."""
from pathlib import Path
import copy
import json
import re
import sys
from apple import binding

ROOT = Path(__file__).resolve().parents[2]


def convert(node, inherited=None):
    kind = node.get("$type", inherited)
    if "$value" not in node:
        return {key: value if key.startswith("$") else convert(value, kind)
                for key,value in node.items() if key not in {"$metadata","$schema"}}
    value = node["$value"]
    if str(value).startswith("{"):
        return node
    if kind == "color":
        if not re.fullmatch("#[0-9a-fA-F]{6}",value):
            raise ValueError("Expected sRGB hex")
        value = {"colorSpace":"srgb","components":[int(value[i:i+2],16)/255 for i in [1,3,5]]}
    if kind in {"duration","dimension"}:
        unit = "ms" if kind=="duration" else "px"
        if not value.endswith(unit):
            raise ValueError("Unexpected unit")
        value = {"unit":unit,"value":float(value[:-2])}
    return {**node,"$value":value}


def roles(graph):
    action = binding(graph,"semantic.color.brand.default")
    gap = binding(graph,"semantic.space.component.md")
    if not re.fullmatch("#[0-9a-fA-F]{6}",action) or not re.fullmatch("[0-9]+px",gap):
        raise ValueError("Invalid status panel role")
    return {"action":action,"gap":int(gap[:-2])}


def render(graph, target):
    if target=="dtcg":
        return json.dumps(convert(graph),indent=2)
    panel = roles(graph)
    if target=="compose":
        return f"""import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

object StatusPanelTokens {{
    val action = Color(0xFF{panel['action'][1:]})
    val gap = {panel['gap']}.dp
}}"""
    if target=="react-native":
        return "export const statusPanel = "+json.dumps(panel)+" as const"
    raise ValueError("Unsupported target")


def verify(graph):
    data = convert(graph)
    if binding(data,"semantic.space.component.md")["unit"]!="px":
        raise ValueError("Broken dimension")
    if binding(data,"semantic.color.brand.default")["colorSpace"]!="srgb":
        raise ValueError("Broken color")
    changed = copy.deepcopy(graph)
    changed["semantic"]["space"]["component"]["md"]["$value"]="37px"
    for target in ("dtcg","compose","react-native"):
        if render(changed,target)==render(graph,target):
            raise ValueError(f"{target} failed to propagate a semantic change")
    print("Verified interchange and native role propagation")


if __name__=="__main__":
    graph = json.loads((ROOT/"design/tokens/tokens.json").read_text())
    if sys.argv[1:]==["verify"]:
        verify(graph)
    else:
        print(render(graph,sys.argv[1]))
