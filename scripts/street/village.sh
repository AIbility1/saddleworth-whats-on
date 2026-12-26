# Build one village and put it in the site:  STREET_WORK=<work folder> BLENDER=<blender program> sh village.sh lees     (DRAFT=1 for a quick look)
# The work folder holds <village>/ with village.json, fronts.py, wide.json and dtm.bin (village-vdata.mjs makes the last two).
# STREET_SRC is where scene.py, fronts.py, area.py, web.py and the textures are: the Uppermill work folder.
v=${1:-lees}; H=$(cd "$(dirname "$0")" && pwd); W=${STREET_WORK:-.}; A="$H/../../app/street/data/$v"; cd "$W/$v" || exit 1
rm -f web/street.gz web/street.json web/places.json
"${BLENDER:-blender}" -b -t 8 -P "$H/village.py" -- "$PWD" > build.log 2>&1
grep -E "Error|Traceback|BYTES|missed|^IN ROAD|^walkable|^REACH.*(NO|blocked)|NO EDGE|NO PLACE" build.log
if grep -q "^Traceback" build.log || [ ! -s web/street.gz ] || [ ! -s web/places.json ]; then echo BUILD FAILED; tail -5 build.log; exit 1; fi
mkdir -p "$A" && cp web/street.gz web/street.json web/places.json web/ground1.png web/ground2.png "$A/" && ls -la web/street.gz && node "$H/pack.mjs" "$v"
