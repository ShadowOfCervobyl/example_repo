"""One PM gate. QA evidence is collected by GAM while implementing the story."""
import hashlib
import json
import subprocess

REPORT=".github/feature.json"
KINDS={"happy","unit","integration","journey","boundary","failure","recovery","regression","security"}


def require(condition,reason):
    if not condition:
        raise ValueError(reason)


def fields(item, names):
    for name in names.split():
        require(isinstance(item.get(name),str) and item[name].strip(),"Missing "+name)


def validate(data):
    fields(data,"story implementer pm")
    require(data["implementer"].strip().casefold()!=data["pm"].strip().casefold(),"Independent PM required")
    require(data["security"]==[] and data["uncovered"]==[],"Resolve all findings and coverage gaps")
    require(data["pmVerdict"]=="pass","PM must verify the whole feature")
    paths=set()
    ids=set()
    require(isinstance(data["criteria"],list) and data["criteria"],"Missing acceptance criteria")
    for item in data["criteria"]:
        fields(item,"id expected observed pmEvidence")
        key=item["id"]
        require(key not in ids,"Duplicate criterion")
        ids.add(key)
        require(isinstance(item["paths"],list) and item["paths"],"List each reachable path")
        for path in item["paths"]:
            require(isinstance(path,str) and path.strip() and (key,path) not in paths,"Invalid path")
            paths.add((key,path))
    seen=set()
    covered=set()
    kinds=set()
    happy=set()
    for test in data["tests"]:
        fields(test,"criterion path kind id expected observed proof")
        pair=(test["criterion"],test["path"])
        require(pair in paths and test["kind"] in KINDS,"Unmapped case")
        require(test["id"] not in seen and test["result"]=="pass","Missing, repeated or failing test")
        seen.add(test["id"])
        covered.add(pair)
        kinds.add(test["kind"])
        if test["kind"]=="happy":
            happy.add(test["criterion"])
    require(paths==covered and kinds==KINDS and happy==ids,"Incomplete GAM test evidence")
    require(data["acceptance"]=={"actor":"user","decision":"accept"},"Prompt initiator sign-off required")


def verify(base,head=""):
    refs=[base,head] if head else ["--cached",base]
    patch=subprocess.check_output(["git","diff","--raw","--no-abbrev","--no-renames","-z",*refs,
        "--",".",":(exclude)"+REPORT,":(exclude).github/gam-approval.json"])
    digest=hashlib.sha256(patch).hexdigest()
    result=subprocess.run(["git","show",head+":"+REPORT],capture_output=True)
    require(result.returncode==0,"PM report needed for "+base+" patchSha256 "+digest)
    data=json.loads(result.stdout)
    require(data["base"]==base and data["patchSha256"]==digest,"Stale PM report. Expected "+base+" patchSha256 "+digest)
    validate(data)
